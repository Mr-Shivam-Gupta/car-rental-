const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMockDB = false;
const DATA_DIR = path.join(__dirname, '..', 'data');

// Create local data directory if it doesn't exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to generate a random 24-character hex ID (similar to ObjectId)
const generateId = () => {
  return [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
};

// File database helper
class MockModel {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(DATA_DIR, `${name.toLowerCase()}s.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  _read() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  _write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  async find(query = {}) {
    let items = this._read();
    return items.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = await this.find(query);
    return items[0] || null;
  }

  async findById(id) {
    const items = this._read();
    return items.find(item => item._id === id) || null;
  }

  async create(data) {
    const items = this._read();
    const newItem = {
      _id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    items.push(newItem);
    this._write(items);
    return newItem;
  }

  async findByIdAndUpdate(id, data, options = {}) {
    const items = this._read();
    const idx = items.findIndex(item => item._id === id);
    if (idx === -1) return null;
    items[idx] = {
      ...items[idx],
      ...data,
      updatedAt: new Date().toISOString()
    };
    this._write(items);
    return items[idx];
  }

  async findByIdAndDelete(id) {
    const items = this._read();
    const idx = items.findIndex(item => item._id === id);
    if (idx === -1) return null;
    const deleted = items.splice(idx, 1)[0];
    this._write(items);
    return deleted;
  }

  async deleteOne(query = {}) {
    const items = this._read();
    const idx = items.findIndex(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
    if (idx === -1) return { deletedCount: 0 };
    items.splice(idx, 1);
    this._write(items);
    return { deletedCount: 1 };
  }

  async countDocuments(query = {}) {
    const items = await this.find(query);
    return items.length;
  }
}

// Connection function
const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/car_rental';
  try {
    // Set connection timeout to 3 seconds for quick fallback
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('MongoDB Connected successfully.');
  } catch (err) {
    console.warn(`\n⚠️  MongoDB Connection failed: ${err.message}`);
    console.warn('⚙️  Falling back to Local File Database (JSON) Mode.\n');
    isMockDB = true;
  }
};

// Model registry / wrapper
const models = {};
const registerModel = (name, schema) => {
  // Always define Mongoose model in case MongoDB connects later
  let mongooseModel;
  try {
    mongooseModel = mongoose.model(name, schema);
  } catch (e) {
    mongooseModel = mongoose.model(name);
  }

  const mockModel = new MockModel(name);

  // Return a proxy that directs calls to MongoDB Mongoose or Mock JSON depending on state
  const proxy = new Proxy({}, {
    get(target, prop) {
      if (isMockDB) {
        if (typeof mockModel[prop] === 'function') {
          return mockModel[prop].bind(mockModel);
        }
        return mockModel[prop];
      } else {
        if (typeof mongooseModel[prop] === 'function') {
          return mongooseModel[prop].bind(mongooseModel);
        }
        return mongooseModel[prop];
      }
    }
  });

  models[name] = proxy;
  return proxy;
};

module.exports = {
  connectDB,
  registerModel,
  getIsMockDB: () => isMockDB
};

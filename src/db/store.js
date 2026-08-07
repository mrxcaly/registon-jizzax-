const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

class Store {
  constructor(name) {
    this.file = path.join(DATA_DIR, `${name}.json`);
    if (!fs.existsSync(this.file)) {
      fs.writeFileSync(this.file, '[]', 'utf-8');
    }
  }

  _read() {
    return JSON.parse(fs.readFileSync(this.file, 'utf-8'));
  }

  _write(rows) {
    fs.writeFileSync(this.file, JSON.stringify(rows, null, 2), 'utf-8');
  }

  all() {
    return this._read();
  }

  find(predicate) {
    return this._read().find(predicate);
  }

  filter(predicate) {
    return this._read().filter(predicate);
  }

  findById(id) {
    return this._read().find((r) => r.id === Number(id));
  }

  insert(row) {
    const rows = this._read();
    const nextId = rows.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
    const record = { id: nextId, ...row };
    rows.push(record);
    this._write(rows);
    return record;
  }

  update(id, patch) {
    const rows = this._read();
    const idx = rows.findIndex((r) => r.id === Number(id));
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch };
    this._write(rows);
    return rows[idx];
  }

  remove(id) {
    const rows = this._read();
    const next = rows.filter((r) => r.id !== Number(id));
    this._write(next);
    return next.length !== rows.length;
  }
}

module.exports = Store;

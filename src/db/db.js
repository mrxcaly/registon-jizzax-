const Store = require('./store');

const users = new Store('users');
const requests = new Store('requests');
const pageContent = new Store('page_content');
const courses = new Store('courses');

function getContent(pageKey, sectionKey, fallback = '') {
  const row = pageContent.find((r) => r.pageKey === pageKey && r.sectionKey === sectionKey);
  return row ? row.body : fallback;
}

function setContent(pageKey, sectionKey, body) {
  const row = pageContent.find((r) => r.pageKey === pageKey && r.sectionKey === sectionKey);
  if (row) {
    return pageContent.update(row.id, { body, updatedAt: new Date().toISOString() });
  }
  return pageContent.insert({ pageKey, sectionKey, body, updatedAt: new Date().toISOString() });
}

function getPageContent(pageKey) {
  const rows = pageContent.filter((r) => r.pageKey === pageKey);
  const map = {};
  rows.forEach((r) => {
    map[r.sectionKey] = r.body;
  });
  return map;
}

module.exports = { users, requests, pageContent, courses, getContent, setContent, getPageContent };

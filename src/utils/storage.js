// src/utils/storage.js
const KEY = 'dimshift_progress_v1';

export const Storage = {
  init(){
    if(!localStorage.getItem(KEY)){
      localStorage.setItem(KEY, JSON.stringify({ completed: [] }));
    }
  },
  getCompleted(){
    try {
      const { completed } = JSON.parse(localStorage.getItem(KEY) || '{"completed":[]}');
      return Array.isArray(completed) ? completed : [];
    } catch(e){ return []; }
  },
  markCompleted(index){
    const data = JSON.parse(localStorage.getItem(KEY) || '{"completed":[]}');
    if(!data.completed.includes(index)){
      data.completed.push(index);
      localStorage.setItem(KEY, JSON.stringify(data));
    }
  }
};

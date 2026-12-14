// PetCare - Data Structures (same logic as cpp/ds_petcare.cpp), written from scratch.
(function () {
  // 1) Hash Table: key -> drawer number -> small list. put/get/has/remove: O(1)
  function HashTable(size) { this.b = []; for (var i = 0; i < (size || 16); i++) this.b.push([]); this.n = 0; }
  HashTable.prototype.drawer = function (key) {
    var h = 0; key = String(key);
    for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % this.b.length;
    return h;
  };
  HashTable.prototype.put = function (key, val) { this.b[this.drawer(key)].push({ k: String(key), v: val }); this.n++; };
  HashTable.prototype.get = function (key) {
    var d = this.b[this.drawer(key)], r = [];
    for (var i = 0; i < d.length; i++) if (d[i].k === String(key)) r.push(d[i].v);
    return r;
  };
  HashTable.prototype.has = function (key) { return this.get(key).length > 0; };
  HashTable.prototype.remove = function (key) {
    var d = this.b[this.drawer(key)];
    for (var i = 0; i < d.length; i++) if (d[i].k === String(key)) { d.splice(i, 1); this.n--; return true; }
    return false;
  };

  // 2) Queue (linked list): first in, first out. enqueue/dequeue: O(1)
  function Queue() { this.head = null; this.tail = null; this.n = 0; }
  Queue.prototype.enqueue = function (v) {
    var node = { v: v, next: null };
    if (this.tail) this.tail.next = node; else this.head = node;
    this.tail = node; this.n++;
  };
  Queue.prototype.dequeue = function () {
    if (!this.head) return undefined;
    var node = this.head; this.head = node.next;
    if (!this.head) this.tail = null;
    this.n--; return node.v;
  };
  Queue.prototype.toArray = function () { var r = [], c = this.head; while (c) { r.push(c.v); c = c.next; } return r; };

  // Queue that keeps only the last `max` items (used for the chat history sent to the bot)
  function BoundedQueue(max) { this.q = new Queue(); this.max = max; }
  BoundedQueue.prototype.push = function (v) { this.q.enqueue(v); if (this.q.n > this.max) this.q.dequeue(); };
  BoundedQueue.prototype.toArray = function () { return this.q.toArray(); };

  // 3) Binary Search on a sorted array: O(log n)
  function lowerBound(arr, x, key, trace) {            // first index whose value >= x
    key = key || function (v) { return v; };
    var lo = 0, hi = arr.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (trace) trace.push({ lo: lo, mid: mid, hi: hi });
      if (key(arr[mid]) < x) lo = mid + 1; else hi = mid;
    }
    return lo;
  }
  function nearest(arr, x, k, key) {                   // k nearest items: start at the found position, walk both sides
    key = key || function (v) { return v; };
    var right = lowerBound(arr, x, key), left = right - 1, out = [];
    while (out.length < k && (left >= 0 || right < arr.length)) {
      if (right >= arr.length || (left >= 0 && x - key(arr[left]) <= key(arr[right]) - x)) out.push(arr[left--]);
      else out.push(arr[right++]);
    }
    return out;
  }

  window.PCDS = { HashTable: HashTable, Queue: Queue, BoundedQueue: BoundedQueue, lowerBound: lowerBound, nearest: nearest };
})();

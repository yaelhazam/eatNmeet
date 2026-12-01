/*
 * eatNmeet in-browser server.
 * Used by both the website (../index.html) and the app demo (../app/).
 * Same routes and rules as server-v2, with data from seed.json kept in the browser.
 * Because both clients share this file and the same storage key, a seat you take on
 * the website shows up in the app, just like two clients talking to one real server.
 */
(function (global) {
  'use strict';
  var STORE_KEY = 'eatnmeet-shared-v1';
  var db = null, listeners = [];

  function uid() { return 'e_' + Math.random().toString(16).slice(2, 10); }
  function dateIn(days, hhmm) {
    var d = new Date(); d.setDate(d.getDate() + days);
    var p = String(hhmm || '19:00').split(':'); d.setHours(+p[0], +p[1], 0, 0);
    return d.toISOString();
  }
  function fromSeed(seed) {
    var u = seed.users.reduce(function (m, x) { m[x._id] = x; return m; }, {});
    return {
      users: seed.users,
      events: seed.events.map(function (e) {
        var host = u[e.event_userId] || {};
        var o = Object.assign({}, e, { event_date: dateIn(e.inDays, e.event_time), event_hostFName: host.user_firstName, event_hostLName: host.user_lastName });
        delete o.inDays; return o;
      })
    };
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) {} }
  function loadSaved() { try { var r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }

  var base = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/api\.js(\?.*)?$/, '') : 'shared/';
  var seedPromise = null;
  function getSeed() {
    if (!seedPromise) seedPromise = fetch(base + 'seed.json').then(function (r) { if (!r.ok) throw new Error('seed ' + r.status); return r.json(); });
    return seedPromise;
  }

  var ready = (function () {
    var saved = loadSaved();
    if (saved) { db = saved; return Promise.resolve(); }
    return getSeed().then(function (s) { db = fromSeed(s); save(); });
  })();

  function ev(id) { for (var i = 0; i < db.events.length; i++) if (db.events[i]._id === id) return db.events[i]; return null; }
  function user(id) { for (var i = 0; i < db.users.length; i++) if (db.users[i]._id === id) return db.users[i]; return null; }
  function byDate(list) { return list.slice().sort(function (a, b) { return new Date(a.event_date) - new Date(b.event_date); }); }

  function route(method, path, body) {
    var m;
    body = body || {};
    if (method === 'GET' && path === '/api/Events/GetAllEvents') return [200, { success: true, events: byDate(db.events) }];
    if (method === 'GET' && (m = path.match(/^\/api\/Events\/find\/(.+)$/))) {
      var f = ev(m[1]); return f ? [200, { success: true, event: f }] : [404, { success: false, message: 'Event not found' }];
    }
    if (method === 'GET' && (m = path.match(/^\/api\/Events\/RegisteredEvents\/(.+)$/))) {
      return [200, byDate(db.events.filter(function (e) { return e.event_Participants.indexOf(m[1]) >= 0; }))];
    }
    if (method === 'GET' && (m = path.match(/^\/api\/Users\/(.+)$/))) {
      var u = user(m[1]); return u ? [200, { success: true, user: u }] : [404, { success: false, message: 'User not found' }];
    }
    if (method === 'POST' && path === '/api/Events/SearchEvent') {
      return [200, { success: true, events: byDate(db.events.filter(function (e) { return !body.event_userId || e.event_userId === body.event_userId; })) }];
    }
    if (method === 'POST' && path === '/api/Events/AddEvent') {
      var missing = ['event_name', 'event_date', 'event_time', 'event_foodType', 'maxParticipants'].filter(function (k) { return !body[k]; });
      if (!body.event_location || !body.event_location.city) missing.push('city');
      if (missing.length) return [422, { success: false, message: 'Validation failed', fields: missing }];
      if (new Date(body.event_date) < new Date()) return [422, { success: false, message: 'Event date must be in the future' }];
      var n = Object.assign({}, body, { _id: uid(), event_Participants: [], maxParticipants: Number(body.maxParticipants), event_price: Number(body.event_price || 0) });
      db.events.push(n); save();
      return [201, { success: true, message: 'Event created', insertedId: n._id }];
    }
    if (method === 'PUT' && (m = path.match(/^\/api\/Events\/AddParticipantToEvent\/(.+)$/))) {
      var e = ev(m[1]);
      if (!e) return [404, { success: false, message: 'Event not found' }];
      if (e.event_Participants.indexOf(body._id) >= 0) return [409, { success: false, message: 'You are already registered to this event' }];
      if (new Date(e.event_date) < new Date()) return [409, { success: false, message: 'This event already took place' }];
      if (e.event_Participants.length >= e.maxParticipants) return [409, { success: false, message: 'This event is full' }];
      e.event_Participants.push(body._id); save();
      return [200, { success: true, message: 'Joined the event. Enjoy your meal!' }];
    }
    if (method === 'PUT' && (m = path.match(/^\/api\/Events\/RemoveParticipantFromEvent\/(.+)$/))) {
      var r = ev(m[1]);
      if (!r) return [404, { success: false, message: 'Event not found' }];
      var i = r.event_Participants.indexOf(body._id);
      if (i < 0) return [409, { success: false, message: 'User is not registered to this event' }];
      r.event_Participants.splice(i, 1); save();
      return [200, { success: true, message: 'Removed from event' }];
    }
    return [404, { success: false, message: 'Route not found' }];
  }

  global.EatNMeetAPI = {
    ready: ready,
    request: function (method, path, body) {
      var out = route(method, path, body);
      var res = { status: out[0], body: out[1] };
      listeners.forEach(function (fn) { try { fn(method, path, body, res); } catch (e) {} });
      return res;
    },
    onRequest: function (fn) { listeners.push(fn); },
    user: function (id) { return user(id); },
    reset: function () {
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      return getSeed().then(function (s) { db = fromSeed(s); save(); });
    },
    // Another tab (the app or the website) changed the data: reload it.
    onExternalChange: function (fn) {
      window.addEventListener('storage', function (e) { if (e.key === STORE_KEY && e.newValue) { try { db = JSON.parse(e.newValue); fn(); } catch (x) {} } });
    }
  };
})(window);

![Two old telephones ring each other over one wavy wire](.github/readme-assets/hero.svg)

# Calling

Voice calls between two browsers. Pick a name, type a friend's name, and their phone rings.

<img src=".github/readme-assets/screen.jpg" alt="Screenshot of Calling" width="49%">
<img src=".github/readme-assets/screen2.jpg" alt="Screenshot of Calling" width="49%">

- Audio goes straight from one browser to the other over WebRTC.
- The server only introduces the two sides. It never hears the call.
- Ring, answer, decline, busy, mute, missed call and hang up all work.

## Run it

```bash
npm install
npm start
```

Open http://localhost:8080 in two windows and call yourself.

## Good to know

- Browsers allow the microphone only on `localhost` or over https, so put it behind https to call from another device.
- It uses a public STUN server and no TURN server, so two very strict networks may fail to connect.
- Names are first come, first served. There are no accounts.

---

Made by [Yashraj Ghemud](https://github.com/yashraj-ghemud).

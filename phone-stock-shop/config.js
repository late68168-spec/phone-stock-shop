// ============================================================================
// ตั้งค่าการเชื่อมต่อ Firebase (สำหรับสต็อคแบบ Real-Time) และ Telegram Bot
// ============================================================================

const APP_CONFIG = {
  // รหัส PIN สำหรับเข้าหน้าจัดการสต็อค (Admin)
  ADMIN_PIN: "8378",

  // 1. ตั้งค่า Telegram Bot (สร้างบอทได้ที่ @BotFather ใน Telegram)
  TELEGRAM_BOT_TOKEN: "8649625978:AAH0wLJGMFYttdAg3M3fDvYs8VT3AiUL-C0",
  TELEGRAM_CHAT_ID: "9064663663",   // เช่น "987654321" (หาได้จาก @userinfobot)

  // 2. ตั้งค่า Firebase Realtime Database (สร้างฟรีที่ console.firebase.google.com)
  // หากยังไม่ใส่ ระบบจะทำงานใน "โหมดทดลอง (Local)" บนเครื่องนี้แทน
  FIREBASE_CONFIG: {
    apiKey: "",
    authDomain: "",
    databaseURL: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  }
};

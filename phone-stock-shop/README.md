# 📱 PhoneStock Pro — ระบบขาย & เช็คสต็อคโทรศัพท์แบบ Real-Time

เว็บแอปสำหรับร้านขายโทรศัพท์ ให้ลูกน้องเช็คสต็อคและกดสั่งซื้อ/เบิกสินค้าได้ทันที พร้อมแจ้งเตือนเข้า **Telegram** ของเจ้าของร้าน และอัปเดตสต็อคแบบ **Real-Time** (รองรับการอัปโหลดขึ้น **GitHub Pages** ฟรี)

---

## 🚀 วิธีตั้งค่าใช้งานจริง (3 ขั้นตอน)

### 1. สร้าง Telegram Bot (เพื่อรับแจ้งเตือนเวลาลูกน้องสั่งของ)
1. เปิดแอป Telegram แล้วค้นหา `@BotFather`
2. พิมพ์ `/newbot` แล้วตั้งชื่อบอทตามขั้นตอน จะได้ **Bot Token** (เช่น `123456789:ABCdef...`)
3. ค้นหา `@userinfobot` ใน Telegram แล้วกด Start เพื่อดู **Chat ID** ของคุณ (ตัวเลข เช่น `987654321`)
4. **สำคัญ:** กดทักแชทบอทที่คุณเพิ่งสร้างไว้ 1 ครั้ง (กด Start) เพื่อให้บอทส่งข้อความหาคุณได้
5. นำ `Bot Token` และ `Chat ID` ไปใส่ในไฟล์ `config.js`

---

### 2. ตั้งค่า Firebase Realtime Database (ฟรี! เพื่อให้สต็อคอัปเดตตรงกันทุกเครื่องแบบ Real-Time)
1. เข้าไปที่ [Firebase Console](https://console.firebase.google.com/) แล้วสร้างโปรเจกต์ใหม่ (ฟรี)
2. ไปที่เมนู **Build > Realtime Database** แล้วกด **Create Database** (เลือกโหมด Test mode ก่อนเพื่อให้เขียน/อ่านได้ทันที)
3. ไปที่ **Project Settings (รูปฟันเฟือง) > Your apps > เลือกไอคอน Web (`</>`)**
4. คัดลอกค่า `firebaseConfig` มาวางในไฟล์ `config.js`

---

### 3. เอาขึ้น GitHub Pages (ให้ลูกน้องเปิดใช้งานผ่านลิงก์เว็บ)
1. สร้าง Repository ใหม่บน [GitHub](https://github.com/)
2. อัปโหลดไฟล์ทั้งหมด (`index.html`, `style.css`, `app.js`, `config.js`) ขึ้นไปที่ Repository
3. ไปที่ **Settings > Pages** ของ Repository นั้น
4. ตรงหัวข้อ **Branch** เลือก `main` (หรือ `master`) แล้วกด **Save**
5. รอประมาณ 1-2 นาที จะได้ลิงก์เว็บ `https://ชื่อผู้ใช้ของคุณ.github.io/ชื่อ-repo/` สำหรับส่งให้ลูกน้องใช้งานได้เลย!

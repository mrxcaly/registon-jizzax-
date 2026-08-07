const bcrypt = require('bcryptjs');
const { users, requests, pageContent, courses } = require('./db');

function hash(pw) {
  return bcrypt.hashSync(pw, 10);
}

function seed() {
  if (users.all().length === 0) {
    const admin = users.insert({
      role: 'admin',
      firstName: 'Admin',
      lastName: 'Registon',
      phone: '+998900000000',
      username: 'admin',
      passwordHash: hash('admin123'),
      level: null,
      createdAt: new Date().toISOString(),
    });

    const teacher1 = users.insert({
      role: 'support',
      firstName: 'Malika',
      lastName: 'Yusupova',
      phone: '+998911112233',
      username: 'malika',
      passwordHash: hash('support123'),
      level: null,
      createdAt: new Date().toISOString(),
    });

    const teacher2 = users.insert({
      role: 'support',
      firstName: 'Jasur',
      lastName: 'Karimov',
      phone: '+998933334455',
      username: 'jasur',
      passwordHash: hash('support123'),
      level: null,
      createdAt: new Date().toISOString(),
    });

    const student1 = users.insert({
      role: 'student',
      firstName: 'Dilnoza',
      lastName: 'Rakhimova',
      phone: '+998955556677',
      username: 'dilnoza',
      passwordHash: hash('student123'),
      level: 'Intermediate',
      createdAt: new Date().toISOString(),
    });

    const student2 = users.insert({
      role: 'student',
      firstName: 'Aziz',
      lastName: 'Normatov',
      phone: '+998977778899',
      username: 'aziz',
      passwordHash: hash('student123'),
      level: 'Beginner',
      createdAt: new Date().toISOString(),
    });

    const now = Date.now();
    requests.insert({
      studentId: student1.id,
      studentName: `${student1.firstName} ${student1.lastName}`,
      supportId: teacher1.id,
      level: 'Intermediate',
      message: 'Ingliz tili darajamni tekshirmoqchiman',
      status: 'arrived',
      createdAt: new Date(now - 3600 * 1000).toISOString(),
      arrivedAt: new Date(now - 3000 * 1000).toISOString(),
    });

    requests.insert({
      studentId: student2.id,
      studentName: `${student2.firstName} ${student2.lastName}`,
      supportId: teacher2.id,
      level: 'Beginner',
      message: "Kursga yozilish bo'yicha maslahat kerak",
      status: 'pending',
      createdAt: new Date(now - 600 * 1000).toISOString(),
      arrivedAt: null,
    });

    console.log('Demo foydalanuvchilar yaratildi:');
    console.log('  admin / admin123');
    console.log('  malika / support123 (support)');
    console.log('  jasur / support123 (support)');
    console.log('  dilnoza / student123 (o\'quvchi)');
    console.log('  aziz / student123 (o\'quvchi)');
  }

  if (pageContent.all().length === 0) {
    const now = new Date().toISOString();
    const entries = [
      ['home', 'hero_title', "Kelajagingizga sarmoya kiriting"],
      ['home', 'hero_subtitle', "Registon Jizzax filiali — ingliz tili va IT yo'nalishlari bo'yicha zamonaviy ta'lim markazi. Malakali ustozlar, amaliy mashg'ulotlar va individual yondashuv."],
      ['home', 'hero_cta', "Bepul sinov darsiga yoziling"],
      ['home', 'about_snippet', "Biz 2018-yildan buyon Jizzax shahrida minglab o'quvchilarni xalqaro sertifikatlarga va zamonaviy kasblarga tayyorlab kelmoqdamiz."],
      ['about', 'title', "Biz haqimizda"],
      ['about', 'body', "Registon Jizzax filiali — malakali ustozlar jamoasi, zamonaviy metodika va qulay o'quv muhitiga ega ta'lim markazi. Har bir o'quvchi uchun individual dastur tuzamiz va natijani kafolatlaymiz."],
      ['about', 'mission', "Bizning maqsadimiz — har bir o'quvchini zamon talablariga javob beradigan bilim va ko'nikmalar bilan qurollantirish."],
      ['about', 'vision', "Jizzax viloyatidagi eng ishonchli va natijaga yo'naltirilgan ta'lim markazi bo'lish."],
      ['contact', 'address', "Jizzax shahri, Sharof Rashidov ko'chasi, 12-uy"],
      ['contact', 'phone', "+998 91 234 56 78"],
      ['contact', 'email', "info@registon-jizzax.uz"],
      ['contact', 'work_hours', "Dushanba – Shanba: 09:00 – 19:00"],
      ['footer', 'text', "© Registon Jizzax filiali. Barcha huquqlar himoyalangan."],
    ];
    entries.forEach(([pageKey, sectionKey, body]) => {
      pageContent.insert({ pageKey, sectionKey, body, updatedAt: now });
    });
  }

  if (courses.all().length === 0) {
    const now = new Date().toISOString();
    [
      { title: 'General English', level: 'Beginner – Advanced', duration: '10 oy', price: "450 000 so'm/oy", description: "Umumiy ingliz tili kursi — nutq, grammatika va yozuv ko'nikmalarini rivojlantirish." },
      { title: 'IELTS Tayyorlov', level: 'Intermediate – Advanced', duration: '4 oy', price: "600 000 so'm/oy", description: "IELTS imtihoniga maqsadli tayyorlov, mock testlar va individual feedback." },
      { title: 'Kids English', level: '7-12 yosh', duration: 'Davomiy', price: "350 000 so'm/oy", description: "Bolalar uchun o'yin asosidagi qiziqarli ingliz tili darslari." },
      { title: 'IT & Dasturlash', level: "Boshlang'ich", duration: '8 oy', price: "500 000 so'm/oy", description: "Web dasturlash asoslari: HTML, CSS, JavaScript va loyihalar ustida ishlash." },
    ].forEach((c) => courses.insert({ ...c, updatedAt: now }));
  }
}

module.exports = seed;

if (require.main === module) {
  seed();
  console.log('Seed muvaffaqiyatli yakunlandi.');
}

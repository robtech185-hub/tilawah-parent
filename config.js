// بيانات مشروع Supabase لتطبيق ولي الأمر (نفس مشروع تطبيقي الطالب والمعلم)
// المفتاح المطلوب هو anon / publishable فقط. لا تضع service_role أبدًا.
window.TILAWA_CONFIG = {
  SUPABASE_URL: "https://fvydecjoebdihtgiteka.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_boW5ygRV5k_DQKBv9nnYRQ_rW1WQhSK",
  EMAIL: "tilawa601@gmail.com",
  // رابط raw.githubusercontent.com لملف notifications.json لنشر الإشعارات العامة لكل الأولياء
  GITHUB_NOTIFICATIONS_URL: "./notifications.json",
  // اتركه false إلا بعد إضافة google-services.json من Firebase
  ENABLE_PUSH: false,
  // جداول نتائج الألعاب التي يقرأها ولي الأمر في ملف الابن
  GAME_TABLES: ["tl_game_results"]
};

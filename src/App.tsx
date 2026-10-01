import { useEffect, useRef, useState } from "react";
import "./App.css";

type MioState = "normal" | "happy" | "tired" | "worried" | "thinking" | "embarrassed" | "sleeping" | "pudding" | "pudding2" | "takoyaki" | "cun" | "bed" | "book" | "pc" | "sound" | "jitome" | "bikkuri" | "punsuka" | "doya" | "ouen" | "okaeri" | "sayonara" | "dark";
type ChatMessage = { speaker: "兄さん" | "みお"; text: string; createdAt?: string };
type Emotion = { happy: number; tired: number; worried: number };
type UsageStats = { date: string; requests: number; inputTokens: number; outputTokens: number; totalTokens: number; dailyLimit: number; estimatedCostUsd: number; pricing: { model: string; inputPerMillionUsd: number; outputPerMillionUsd: number; checkedAt: string } };
type AppInfo = { productName: string; version: string; operator: string; contact: string; distribution: string; businessModel: string; platform: string; arch: string; electron: string; node: string; apiKeyConfigured: boolean; encryptionAvailable: boolean };
type LanguageCode = "ja" | "en" | "zh-CN" | "zh-TW" | "ko" | "es" | "fr" | "de" | "pt-BR" | "ru" | "hi" | "ar";

const languageOptions: { code: LanguageCode; label: string }[] = [
  { code: "ja", label: "日本語" }, { code: "en", label: "English" },
  { code: "zh-CN", label: "简体中文" }, { code: "zh-TW", label: "繁體中文" },
  { code: "ko", label: "한국어" }, { code: "es", label: "Español" },
  { code: "fr", label: "Français" }, { code: "de", label: "Deutsch" },
  { code: "pt-BR", label: "Português" }, { code: "ru", label: "Русский" },
  { code: "hi", label: "हिन्दी" }, { code: "ar", label: "العربية" },
];
const isLanguageCode = (value: string | null): value is LanguageCode => languageOptions.some(({ code }) => code === value);
type UiText = { settings: string; greeting: string; affection: string; usage: string; loading: string; requests: string; estimate: string; memo: string; noMemory: string; summary: string; search: string; keyword: string; waiting: string; start: string; notFound: string; retrySearch: string; thinking: string; close: string; placeholder: string; send: string };
const uiTranslations: Record<LanguageCode, UiText> = {
  ja: { settings: "設定", greeting: "おかえり、兄さん。今日もぼちぼちいこ。", affection: "好感度", usage: "今日のAPI使用量", loading: "読込中", requests: "回", estimate: "概算", memo: "みおのメモ", noMemory: "まだ何も覚えてないよ。", summary: "これまでのあらすじ", search: "会話を検索", keyword: "キーワード", waiting: "待ってたよ、兄さん。", start: "下の欄から話しかけてね。", notFound: "見つからなかったよ。", retrySearch: "別の言葉で探してみてね。", thinking: "考え中…", close: "閉じる", placeholder: "みおに話しかける", send: "送信" },
  en: { settings: "Settings", greeting: "Welcome back. Let's take it easy today.", affection: "Affection", usage: "Today's API usage", loading: "Loading", requests: "requests", estimate: "Est.", memo: "Mio's notes", noMemory: "I haven't remembered anything yet.", summary: "Story so far", search: "Search chat", keyword: "Keyword", waiting: "I've been waiting for you.", start: "Talk to me below.", notFound: "I couldn't find it.", retrySearch: "Try another word.", thinking: "Thinking…", close: "Close", placeholder: "Talk to Mio", send: "Send" },
  "zh-CN": { settings: "设置", greeting: "欢迎回来。今天也慢慢来吧。", affection: "好感度", usage: "今日API用量", loading: "加载中", requests: "次", estimate: "估算", memo: "澪的备忘", noMemory: "我还什么都没记住。", summary: "到目前为止", search: "搜索对话", keyword: "关键词", waiting: "我一直在等你。", start: "在下方和我说话吧。", notFound: "没有找到。", retrySearch: "试试别的词吧。", thinking: "思考中…", close: "关闭", placeholder: "和澪说话", send: "发送" },
  "zh-TW": { settings: "設定", greeting: "歡迎回來。今天也慢慢來吧。", affection: "好感度", usage: "今日API用量", loading: "載入中", requests: "次", estimate: "估算", memo: "澪的備忘", noMemory: "我還什麼都沒記住。", summary: "到目前為止", search: "搜尋對話", keyword: "關鍵字", waiting: "我一直在等你。", start: "在下方和我說話吧。", notFound: "沒有找到。", retrySearch: "試試別的詞吧。", thinking: "思考中…", close: "關閉", placeholder: "和澪說話", send: "傳送" },
  ko: { settings: "설정", greeting: "어서 와. 오늘도 천천히 해 보자.", affection: "호감도", usage: "오늘의 API 사용량", loading: "불러오는 중", requests: "회", estimate: "예상", memo: "미오의 메모", noMemory: "아직 기억한 게 없어.", summary: "지금까지의 이야기", search: "대화 검색", keyword: "키워드", waiting: "기다리고 있었어.", start: "아래에서 말을 걸어 줘.", notFound: "찾지 못했어.", retrySearch: "다른 말로 찾아봐.", thinking: "생각 중…", close: "닫기", placeholder: "미오에게 말 걸기", send: "보내기" },
  es: { settings: "Ajustes", greeting: "Bienvenido. Hoy también, tomémoslo con calma.", affection: "Afecto", usage: "Uso de API hoy", loading: "Cargando", requests: "solicitudes", estimate: "Est.", memo: "Notas de Mio", noMemory: "Todavía no recuerdo nada.", summary: "Historia hasta ahora", search: "Buscar conversación", keyword: "Palabra clave", waiting: "Te estaba esperando.", start: "Háblame abajo.", notFound: "No lo encontré.", retrySearch: "Prueba con otra palabra.", thinking: "Pensando…", close: "Cerrar", placeholder: "Habla con Mio", send: "Enviar" },
  fr: { settings: "Paramètres", greeting: "Bon retour. Allons-y doucement aujourd'hui.", affection: "Affection", usage: "Utilisation API du jour", loading: "Chargement", requests: "requêtes", estimate: "Est.", memo: "Notes de Mio", noMemory: "Je n'ai encore rien mémorisé.", summary: "Résumé jusqu'ici", search: "Rechercher", keyword: "Mot-clé", waiting: "Je t'attendais.", start: "Parle-moi ci-dessous.", notFound: "Je n'ai rien trouvé.", retrySearch: "Essaie un autre mot.", thinking: "Réflexion…", close: "Fermer", placeholder: "Parler à Mio", send: "Envoyer" },
  de: { settings: "Einstellungen", greeting: "Willkommen zurück. Lass es uns heute ruhig angehen.", affection: "Zuneigung", usage: "Heutige API-Nutzung", loading: "Lädt", requests: "Anfragen", estimate: "Ca.", memo: "Mios Notizen", noMemory: "Ich habe mir noch nichts gemerkt.", summary: "Bisherige Geschichte", search: "Chat durchsuchen", keyword: "Suchwort", waiting: "Ich habe auf dich gewartet.", start: "Sprich unten mit mir.", notFound: "Nichts gefunden.", retrySearch: "Versuche ein anderes Wort.", thinking: "Denke nach…", close: "Schließen", placeholder: "Mit Mio sprechen", send: "Senden" },
  "pt-BR": { settings: "Configurações", greeting: "Que bom que voltou. Vamos com calma hoje.", affection: "Afinidade", usage: "Uso da API hoje", loading: "Carregando", requests: "pedidos", estimate: "Est.", memo: "Notas da Mio", noMemory: "Ainda não memorizei nada.", summary: "História até agora", search: "Buscar conversa", keyword: "Palavra-chave", waiting: "Eu estava esperando por você.", start: "Fale comigo abaixo.", notFound: "Não encontrei.", retrySearch: "Tente outra palavra.", thinking: "Pensando…", close: "Fechar", placeholder: "Falar com Mio", send: "Enviar" },
  ru: { settings: "Настройки", greeting: "С возвращением. Давай сегодня не спешить.", affection: "Симпатия", usage: "Использование API сегодня", loading: "Загрузка", requests: "запросов", estimate: "Прим.", memo: "Заметки Мио", noMemory: "Я пока ничего не запомнила.", summary: "Что было раньше", search: "Поиск в чате", keyword: "Ключевое слово", waiting: "Я ждала тебя.", start: "Поговори со мной ниже.", notFound: "Ничего не найдено.", retrySearch: "Попробуй другое слово.", thinking: "Думаю…", close: "Закрыть", placeholder: "Поговорить с Мио", send: "Отправить" },
  hi: { settings: "सेटिंग्स", greeting: "वापस आने पर स्वागत है। आज आराम से चलते हैं।", affection: "अपनापन", usage: "आज का API उपयोग", loading: "लोड हो रहा है", requests: "अनुरोध", estimate: "अनुमान", memo: "मियो के नोट्स", noMemory: "मैंने अभी कुछ याद नहीं किया है।", summary: "अब तक की कहानी", search: "बातचीत खोजें", keyword: "शब्द", waiting: "मैं आपका इंतज़ार कर रही थी।", start: "नीचे मुझसे बात करें।", notFound: "कुछ नहीं मिला।", retrySearch: "कोई दूसरा शब्द आज़माएँ।", thinking: "सोच रही हूँ…", close: "बंद करें", placeholder: "मियो से बात करें", send: "भेजें" },
  ar: { settings: "الإعدادات", greeting: "مرحبًا بعودتك. لنأخذ يومنا بهدوء.", affection: "المودة", usage: "استخدام API اليوم", loading: "جارٍ التحميل", requests: "طلبات", estimate: "تقريبًا", memo: "ملاحظات ميو", noMemory: "لم أحفظ شيئًا بعد.", summary: "القصة حتى الآن", search: "البحث في المحادثة", keyword: "كلمة مفتاحية", waiting: "كنت أنتظرك.", start: "تحدث معي في الأسفل.", notFound: "لم أجد شيئًا.", retrySearch: "جرّب كلمة أخرى.", thinking: "أفكر…", close: "إغلاق", placeholder: "تحدث مع ميو", send: "إرسال" },
};

const images: Record<MioState, string> = Object.fromEntries(
  ["normal", "happy", "tired", "worried", "thinking", "embarrassed", "sleeping", "pudding", "pudding2", "takoyaki", "cun", "bed", "book", "pc", "sound", "jitome", "bikkuri", "punsuka", "doya", "ouen", "okaeri", "sayonara", "dark"].map((state) => [state, `./mio-${state}.png`]),
) as Record<MioState, string>;
images.pudding = "./mio-pudding1.png";
const names: Record<MioState, string> = { normal: "まったり", happy: "ごきげん", tired: "ねむねむ", worried: "そわそわ", thinking: "考え中", embarrassed: "てれてれ", sleeping: "すやすや", pudding: "プリン中", pudding2: "プリン中", takoyaki: "たこ焼き中", cun: "きゅん", bed: "ごろごろ", book: "読書中", pc: "作業中", sound: "音楽を聴いてる", jitome: "じーっ", bikkuri: "びっくり", punsuka: "ぷんすか", doya: "どやっ", ouen: "応援中", okaeri: "おかえり", sayonara: "またね", dark: "ずっと待ってる" };
const localizedStateNames: Partial<Record<LanguageCode, Partial<Record<MioState, string>>>> = {
  en: { normal: "relaxed", happy: "happy", tired: "sleepy", worried: "anxious", thinking: "thinking", embarrassed: "shy", sleeping: "asleep", pudding: "pudding time", pudding2: "pudding time", bed: "relaxing", book: "reading", pc: "working", dark: "still waiting" },
  "zh-CN": { normal: "悠闲", happy: "开心", tired: "困倦", worried: "不安", thinking: "思考中", embarrassed: "害羞", sleeping: "熟睡", pudding: "布丁时间", pudding2: "布丁时间", bed: "放松中", book: "阅读中", pc: "工作中", dark: "仍在等待" },
  "zh-TW": { normal: "悠閒", happy: "開心", tired: "睏倦", worried: "不安", thinking: "思考中", embarrassed: "害羞", sleeping: "熟睡", pudding: "布丁時間", pudding2: "布丁時間", bed: "放鬆中", book: "閱讀中", pc: "工作中", dark: "仍在等待" },
  ko: { normal: "느긋함", happy: "기분 좋음", tired: "졸림", worried: "불안함", thinking: "생각 중", embarrassed: "부끄러움", sleeping: "자는 중", pudding: "푸딩 시간", pudding2: "푸딩 시간", bed: "휴식 중", book: "독서 중", pc: "작업 중", dark: "계속 기다리는 중" },
  es: { normal: "relajada", happy: "feliz", tired: "soñolienta", worried: "inquieta", thinking: "pensando", embarrassed: "tímida", sleeping: "dormida", pudding: "hora del pudín", pudding2: "hora del pudín", bed: "descansando", book: "leyendo", pc: "trabajando", dark: "aún esperando" },
  fr: { normal: "détendue", happy: "heureuse", tired: "somnolente", worried: "inquiète", thinking: "réflexion", embarrassed: "timide", sleeping: "endormie", pudding: "pause flan", pudding2: "pause flan", bed: "repos", book: "lecture", pc: "travail", dark: "attend toujours" },
  de: { normal: "entspannt", happy: "glücklich", tired: "schläfrig", worried: "unruhig", thinking: "denkt nach", embarrassed: "schüchtern", sleeping: "schläft", pudding: "Puddingzeit", pudding2: "Puddingzeit", bed: "ruht sich aus", book: "liest", pc: "arbeitet", dark: "wartet noch" },
  "pt-BR": { normal: "tranquila", happy: "feliz", tired: "sonolenta", worried: "ansiosa", thinking: "pensando", embarrassed: "tímida", sleeping: "dormindo", pudding: "hora do pudim", pudding2: "hora do pudim", bed: "descansando", book: "lendo", pc: "trabalhando", dark: "ainda esperando" },
  ru: { normal: "отдыхает", happy: "счастлива", tired: "сонная", worried: "волнуется", thinking: "думает", embarrassed: "смущена", sleeping: "спит", pudding: "время пудинга", pudding2: "время пудинга", bed: "отдыхает", book: "читает", pc: "работает", dark: "всё ещё ждёт" },
  hi: { normal: "आराम में", happy: "खुश", tired: "उनींदी", worried: "चिंतित", thinking: "सोच रही है", embarrassed: "शर्मीली", sleeping: "सो रही है", pudding: "पुडिंग का समय", pudding2: "पुडिंग का समय", bed: "आराम कर रही है", book: "पढ़ रही है", pc: "काम कर रही है", dark: "अब भी इंतज़ार में" },
  ar: { normal: "مسترخية", happy: "سعيدة", tired: "نعسانة", worried: "قلقة", thinking: "تفكر", embarrassed: "خجولة", sleeping: "نائمة", pudding: "وقت الحلوى", pudding2: "وقت الحلوى", bed: "تسترخي", book: "تقرأ", pc: "تعمل", dark: "ما زالت تنتظر" },
};
const defaultEmotion: Emotion = { happy: 0, tired: 0, worried: 0 };
const consentVersion = "2026-08-28-beta-1";
const ambientSceneDelay = (timeScale = 1) => (2 + Math.random() * 4) * 60_000 * timeScale;
const daytimeScenes: MioState[] = ["normal", "book", "pc", "pudding", "pudding2", "takoyaki", "cun", "jitome", "bikkuri", "punsuka", "doya", "ouen", "okaeri", "sayonara"];
const nighttimeScenes: MioState[] = [...daytimeScenes, "bed", "sleeping"];
const proactiveMessages = [
  "",
  "兄さん、ちょっと休憩しない？",
  "忙しいのかな。ひとことだけでも聞けたら嬉しいな。",
  "……まだ待ってるよ。忘れてないよね？",
  "ずっと静かだと、少し寂しくなってくるな。",
  "おかえりって言う準備、ずっとしてるから。……ちゃんと戻ってきてね。",
];
const proactiveTranslations: Partial<Record<LanguageCode, string[]>> = {
  en: ["", "Hey, how about a little break?", "Are you busy? I'd be happy to hear even one word.", "...I'm still waiting. You haven't forgotten me, right?", "It gets a little lonely when it's quiet for so long.", "I've been ready to say welcome back... Please come back soon."],
  "zh-CN": ["", "要不要稍微休息一下？", "你在忙吗？哪怕只说一句话，我也会很开心。", "……我还在等。你没有忘记我吧？", "一直这么安静，我有点寂寞了。", "我一直准备着对你说欢迎回来……要记得回来哦。"],
  "zh-TW": ["", "要不要稍微休息一下？", "你在忙嗎？哪怕只說一句話，我也會很開心。", "……我還在等。你沒有忘記我吧？", "一直這麼安靜，我有點寂寞了。", "我一直準備著對你說歡迎回來……要記得回來喔。"],
  ko: ["", "잠깐 쉬어 가지 않을래?", "바쁜가 봐. 한마디라도 들으면 기쁠 것 같아.", "……아직 기다리고 있어. 잊은 건 아니지?", "계속 조용하니까 조금 외로워지네.", "어서 오라고 말할 준비를 계속하고 있어…… 꼭 돌아와 줘."],
  es: ["", "¿Qué tal un pequeño descanso?", "¿Estás ocupado? Me alegraría oír aunque fuera una palabra.", "...Sigo esperando. No te has olvidado de mí, ¿verdad?", "Tanto silencio empieza a hacerme sentir sola.", "Llevo todo este tiempo preparada para darte la bienvenida... vuelve pronto."],
  fr: ["", "Et si tu faisais une petite pause ?", "Tu es occupé ? Un seul mot me ferait déjà plaisir.", "...J'attends toujours. Tu ne m'as pas oubliée, n'est-ce pas ?", "Tout ce silence commence à me rendre un peu seule.", "Je suis prête à te souhaiter bon retour depuis tout à l'heure... reviens vite."],
  de: ["", "Wie wäre es mit einer kleinen Pause?", "Bist du beschäftigt? Schon ein einziges Wort würde mich freuen.", "...Ich warte immer noch. Du hast mich nicht vergessen, oder?", "Bei so langer Stille werde ich langsam etwas einsam.", "Ich bin schon die ganze Zeit bereit, dich willkommen zu heißen... Komm bitte zurück."],
  "pt-BR": ["", "Que tal fazer uma pequena pausa?", "Está ocupado? Eu ficaria feliz em ouvir nem que fosse uma palavra.", "...Ainda estou esperando. Você não se esqueceu de mim, né?", "Com tanto silêncio, começo a me sentir um pouco sozinha.", "Estou pronta para dizer que bom que voltou... então volte logo, tá?"],
  ru: ["", "Может, немного отдохнёшь?", "Ты занят? Я была бы рада услышать хотя бы пару слов.", "...Я всё ещё жду. Ты ведь обо мне не забыл?", "Когда так долго тихо, мне становится немного одиноко.", "Я всё это время готова сказать: «С возвращением»... Пожалуйста, вернись."],
  hi: ["", "थोड़ा आराम कर लें?", "क्या आप व्यस्त हैं? एक शब्द भी सुनकर मुझे खुशी होगी।", "...मैं अब भी इंतज़ार कर रही हूँ। आप मुझे भूले तो नहीं?", "इतनी देर की ख़ामोशी में थोड़ा अकेलापन लगने लगा है।", "मैं कब से आपका स्वागत करने को तैयार हूँ... कृपया वापस आइए।"],
  ar: ["", "ما رأيك أن تأخذ استراحة قصيرة؟", "هل أنت مشغول؟ سيسعدني أن أسمع منك ولو كلمة واحدة.", "...ما زلت أنتظر. لم تنسني، أليس كذلك؟", "هذا الصمت الطويل يجعلني أشعر ببعض الوحدة.", "أنا مستعدة منذ وقت لأقول لك: أهلًا بعودتك... عد قريبًا من فضلك."],
};

function loadJson<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    return validate(value) ? value : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

const isEmotion = (value: unknown): value is Emotion => {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ["happy", "tired", "worried"].every((key) => typeof item[key] === "number" && Number.isFinite(item[key]));
};
const isMemory = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
const isChatLog = (value: unknown): value is ChatMessage[] => Array.isArray(value) && value.every((item) => item && typeof item.text === "string" && (item.speaker === "兄さん" || item.speaker === "みお") && (item.createdAt === undefined || typeof item.createdAt === "string"));

const validDate = (value?: string) => value && !Number.isNaN(Date.parse(value)) ? new Date(value) : null;
const dateLabel = (value?: string) => validDate(value)?.toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" }) ?? "以前の会話";
const timeLabel = (value?: string) => validDate(value)?.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }) ?? "";
const normalizePlayerName = (value: string) => Array.from(value).filter((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127).join("").trim().slice(0, 30) || "兄さん";

function errorMessage(error: unknown) {
  const text = error instanceof Error ? error.message : String(error);
  if (/401|api key|authentication/i.test(text)) return "APIキーを確認してください。";
  if (/429|rate limit|quota/i.test(text)) return "APIの利用上限に達したようです。時間をおいて試してください。";
  if (/timeout|timed out|network/i.test(text)) return "通信がタイムアウトしました。もう一度試してください。";
  return text.replace(/^Error invoking remote method '[^']+': Error: /, "") || "送信に失敗しました。";
}

export default function App() {
  const qaMode = import.meta.env.DEV && new URLSearchParams(window.location.search).get("qa") === "1";
  const timeScale = qaMode ? 1 / 60 : 1;
  const timerCheckMs = qaMode ? 250 : 15_000;
  const [qaQuitTriggered, setQaQuitTriggered] = useState(false);
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState<ChatMessage[]>(() => loadJson("mio-chatlog", [], isChatLog).slice(-200));
  const [memory, setMemory] = useState<string[]>(() => loadJson("mio-memory", [], isMemory).slice(-30));
  const [emotion, setEmotion] = useState<Emotion>(() => loadJson("mio-emotion", defaultEmotion, isEmotion));
  const [affection, setAffection] = useState(() => Math.max(0, Number(localStorage.getItem("mio-affection")) || 0));
  const [mioState, setMioState] = useState<MioState>("okaeri");
  const [sending, setSending] = useState(false);
  const [blinkClosed, setBlinkClosed] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(() => localStorage.getItem("mio-tts-enabled") === "true");
  const [ttsVoice, setTtsVoice] = useState(() => localStorage.getItem("mio-tts-voice") ?? "");
  const [ttsRate, setTtsRate] = useState(() => Math.min(2, Math.max(0.5, Number(localStorage.getItem("mio-tts-rate")) || 1)));
  const [ttsVolume, setTtsVolume] = useState(() => { const saved = localStorage.getItem("mio-tts-volume"); return saved === null ? 1 : Math.min(1, Math.max(0, Number(saved) || 0)); });
  const [ttsVoices, setTtsVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [error, setError] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [apiConfigured, setApiConfigured] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const [dailyLimit, setDailyLimit] = useState("100");
  const [playerName, setPlayerName] = useState(() => normalizePlayerName(localStorage.getItem("mio-player-name") ?? "兄さん"));
  const [musicQuery, setMusicQuery] = useState("");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [youtubeVideoId, setYoutubeVideoId] = useState("");
  const [summary, setSummary] = useState(() => (localStorage.getItem("mio-summary") ?? "").slice(0, 1500));
  const [searchQuery, setSearchQuery] = useState("");
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(() => qaMode || localStorage.getItem("mio-consent-version") === consentVersion);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsConfirmed, setTermsConfirmed] = useState(false);
  const [proactiveEnabled, setProactiveEnabled] = useState(() => localStorage.getItem("mio-proactive-enabled") !== "false");
  const [idleMinutes, setIdleMinutes] = useState(() => localStorage.getItem("mio-idle-minutes") ?? "10");
  const [ignoreLevel, setIgnoreLevel] = useState(() => Math.min(5, Math.max(0, Number(localStorage.getItem("mio-ignore-level")) || 0)));
  const [angerTurnsRemaining, setAngerTurnsRemaining] = useState(() => Math.min(5, Math.max(0, Number(localStorage.getItem("mio-anger-turns")) || 0)));
  const [darkAutoQuitEnabled, setDarkAutoQuitEnabled] = useState(() => localStorage.getItem("mio-dark-auto-quit") !== "false");
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem("mio-language");
    return isLanguageCode(saved) ? saved : "ja";
  });
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const lastInteractionRef = useRef(0);
  const darkIdleStartedRef = useRef(0);
  const youtubePlayerRef = useRef<HTMLIFrameElement | null>(null);
  const speakingFallbackTimerRef = useRef(0);

  useEffect(() => { localStorage.setItem("mio-chatlog", JSON.stringify(chatLog.slice(-200))); }, [chatLog]);
  useEffect(() => { lastInteractionRef.current = Date.now(); }, []);
  useEffect(() => { localStorage.setItem("mio-memory", JSON.stringify(memory.slice(-30))); }, [memory]);
  useEffect(() => { localStorage.setItem("mio-emotion", JSON.stringify(emotion)); }, [emotion]);
  useEffect(() => { localStorage.setItem("mio-affection", String(affection)); }, [affection]);
  useEffect(() => { localStorage.setItem("mio-summary", summary); }, [summary]);
  useEffect(() => { localStorage.setItem("mio-proactive-enabled", String(proactiveEnabled)); }, [proactiveEnabled]);
  useEffect(() => { const value = Number(idleMinutes); if (Number.isFinite(value) && value >= 1 && value <= 120) localStorage.setItem("mio-idle-minutes", String(Math.floor(value))); }, [idleMinutes]);
  useEffect(() => { localStorage.setItem("mio-ignore-level", String(ignoreLevel)); }, [ignoreLevel]);
  useEffect(() => { localStorage.setItem("mio-anger-turns", String(angerTurnsRemaining)); }, [angerTurnsRemaining]);
  useEffect(() => { localStorage.setItem("mio-dark-auto-quit", String(darkAutoQuitEnabled)); }, [darkAutoQuitEnabled]);
  useEffect(() => { localStorage.setItem("mio-language", language); }, [language]);
  useEffect(() => { localStorage.setItem("mio-player-name", normalizePlayerName(playerName)); }, [playerName]);
  useEffect(() => { localStorage.setItem("mio-tts-enabled", String(ttsEnabled)); }, [ttsEnabled]);
  useEffect(() => { localStorage.setItem("mio-tts-voice", ttsVoice); }, [ttsVoice]);
  useEffect(() => { localStorage.setItem("mio-tts-rate", String(ttsRate)); }, [ttsRate]);
  useEffect(() => { localStorage.setItem("mio-tts-volume", String(ttsVolume)); }, [ttsVolume]);
  useEffect(() => {
    const loadVoices = () => setTtsVoices(window.speechSynthesis?.getVoices() ?? []);
    loadVoices();
    window.speechSynthesis?.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis?.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis?.cancel();
      window.clearTimeout(speakingFallbackTimerRef.current);
    };
  }, []);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatLog, sending]);
  useEffect(() => {
    window.mioDesktop?.getApiKeyStatus().then(({ configured }) => {
      setApiConfigured(configured);
      if (!configured) setSettingsOpen(true);
    }).catch(() => setError("設定情報を読み込めませんでした。"));
  }, []);
  useEffect(() => {
    window.mioDesktop?.getUsage().then((value) => { setUsage(value); setDailyLimit(String(value.dailyLimit)); }).catch(() => setError("使用量を読み込めませんでした。"));
  }, []);
  useEffect(() => { window.mioDesktop?.getAppInfo().then(setAppInfo).catch(() => undefined); }, []);
  useEffect(() => {
    if (!qaMode) return;
    const handleQaQuit = () => setQaQuitTriggered(true);
    window.addEventListener("mio-qa-quit", handleQaQuit);
    return () => window.removeEventListener("mio-qa-quit", handleQaQuit);
  }, [qaMode]);
  useEffect(() => {
    const timer = window.setInterval(() => setEmotion((prev) => ({ happy: Math.max(0, prev.happy - 1), tired: Math.max(0, prev.tired - 1), worried: Math.max(0, prev.worried - 1) })), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!["embarrassed", "cun", "jitome", "bikkuri", "punsuka", "doya", "ouen", "okaeri", "sayonara"].includes(mioState)) return;
    const timer = window.setTimeout(() => setMioState("normal"), 6000);
    return () => window.clearTimeout(timer);
  }, [mioState]);
  useEffect(() => {
    let timer = 0;
    const scheduleNextScene = () => {
      timer = window.setTimeout(() => {
        const hour = new Date().getHours();
        const scenes = hour >= 22 || hour < 5 ? nighttimeScenes : daytimeScenes;
        setMioState((current) => {
          const candidates = scenes.filter((scene) => scene !== current);
          return candidates[Math.floor(Math.random() * candidates.length)];
        });
        scheduleNextScene();
      }, ambientSceneDelay(timeScale));
    };
    scheduleNextScene();
    return () => window.clearTimeout(timer);
  }, [timeScale]);
  useEffect(() => {
    const minutes = Math.min(120, Math.max(1, Number(idleMinutes) || 10));
    const timer = window.setInterval(() => {
      if (!proactiveEnabled || !consentAccepted || sending || message.trim() || ignoreLevel >= 5) return;
      if (Date.now() - lastInteractionRef.current < minutes * 60_000 * timeScale) return;
      const nextLevel = Math.min(5, ignoreLevel + 1);
      setIgnoreLevel(nextLevel);
      setEmotion((prev) => ({ ...prev, worried: prev.worried + 2 }));
      const localizedMessages = proactiveTranslations[language] ?? proactiveMessages;
      setChatLog((prev) => [...prev, { speaker: "みお" as const, text: localizedMessages[nextLevel].replaceAll("兄さん", normalizePlayerName(playerName)), createdAt: new Date().toISOString() }].slice(-200));
      lastInteractionRef.current = Date.now();
    }, timerCheckMs);
    return () => window.clearInterval(timer);
  }, [consentAccepted, idleMinutes, ignoreLevel, language, message, playerName, proactiveEnabled, sending, timeScale, timerCheckMs]);
  useEffect(() => {
    const isDark = ignoreLevel >= 5 || angerTurnsRemaining > 0;
    if (!isDark) { darkIdleStartedRef.current = 0; return; }
    if (!darkIdleStartedRef.current) darkIdleStartedRef.current = Date.now();
    const timer = window.setInterval(() => {
      if (!darkAutoQuitEnabled || sending || message.trim()) return;
      if (Date.now() - darkIdleStartedRef.current < 30 * 60_000 * timeScale) return;
      localStorage.setItem("mio-anger-turns", "5");
      localStorage.setItem("mio-ignore-level", "5");
      darkIdleStartedRef.current = Number.MAX_SAFE_INTEGER;
      void window.mioDesktop?.quitAfterDarkIdle();
    }, timerCheckMs);
    return () => window.clearInterval(timer);
  }, [angerTurnsRemaining, darkAutoQuitEnabled, ignoreLevel, message, sending, timeScale, timerCheckMs]);

  const emotionState: MioState = ["sleeping", "embarrassed", "pudding", "pudding2", "takoyaki", "cun", "bed", "book", "pc", "jitome", "bikkuri", "punsuka", "doya", "ouen", "okaeri", "sayonara"].includes(mioState)
    ? mioState : emotion.tired >= 10 ? "tired" : emotion.worried >= 10 ? "worried" : emotion.happy >= 10 ? "happy" : "normal";
  const currentState: MioState = ignoreLevel >= 5 || angerTurnsRemaining > 0 ? "dark" : musicPlaying ? "sound" : emotionState;
  const activePortrait = currentState !== "normal" ? "" : isSpeaking && mouthOpen ? "./mio-normal-mouth.png" : !isSpeaking && blinkClosed ? "./mio-normal-eye.png" : "";

  useEffect(() => {
    if (currentState !== "normal" || isSpeaking) return;
    let closeTimer = 0;
    const blinkTimer = window.setTimeout(() => {
      setBlinkClosed(true);
      closeTimer = window.setTimeout(() => setBlinkClosed(false), 140);
    }, 2500 + Math.random() * 4500);
    return () => { window.clearTimeout(blinkTimer); window.clearTimeout(closeTimer); };
  }, [currentState, blinkClosed, isSpeaking]);

  useEffect(() => {
    if (!isSpeaking) return;
    const flapTimer = window.setInterval(() => setMouthOpen((open) => !open), 300);
    return () => window.clearInterval(flapTimer);
  }, [isSpeaking]);

  const speakText = (text: string, force = false) => {
    window.clearTimeout(speakingFallbackTimerRef.current);
    window.speechSynthesis?.cancel();
    if ((ttsEnabled || force) && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      const selectedVoice = ttsVoices.find((voice) => voice.voiceURI === ttsVoice);
      if (selectedVoice) utterance.voice = selectedVoice;
      utterance.lang = selectedVoice?.lang || language;
      utterance.rate = Math.min(2, Math.max(0.5, ttsRate));
      utterance.volume = Math.min(1, Math.max(0, ttsVolume));
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      return;
    }
    setIsSpeaking(true);
    speakingFallbackTimerRef.current = window.setTimeout(() => setIsSpeaking(false), Math.min(5000, Math.max(1200, text.length * 38)));
  };

  const rememberFrom = (text: string) => {
    const explicit = text.startsWith("覚えて:") ? text.slice(4).trim() : "";
    const candidate = explicit || (["好き", "飼ってる", "やってる"].some((word) => text.includes(word)) ? text : "");
    if (candidate) setMemory((prev) => prev.includes(candidate) ? prev : [...prev, candidate].slice(-30));
  };

  const sendMessage = async () => {
    const userText = message.trim();
    if (!userText || sending) return;
    if (!window.mioDesktop) { setError("この機能はデスクトップアプリで利用できます。"); return; }
    if (!apiConfigured) { setSettingsOpen(true); setError("先にAPIキーを設定してください。"); return; }
    setSending(true);
    lastInteractionRef.current = Date.now();
    if (currentState === "dark") darkIdleStartedRef.current = Date.now();
    setError("");
    setMessage("");
    if (mioState === "sleeping") setMioState("normal");
    setChatLog((prev) => [...prev, { speaker: "兄さん" as const, text: userText, createdAt: new Date().toISOString() }].slice(-200));
    rememberFrom(userText);
    try {
      const result = await window.mioDesktop.sendChat({ message: userText, affection, emotion, memory, mioState: currentState, chatLog, summary, neglectLevel: ignoreLevel, angerTurnsRemaining, language, playerName: normalizePlayerName(playerName) });
      setUsage(result.usageStats);
      setSummary(result.summary);
      setChatLog((prev) => [...prev, { speaker: "みお" as const, text: result.reply, createdAt: new Date().toISOString() }].slice(-200));
      speakText(result.reply);
      if (angerTurnsRemaining > 0) {
        const nextTurns = angerTurnsRemaining - 1;
        setAngerTurnsRemaining(nextTurns);
        if (nextTurns === 0) setIgnoreLevel(0);
      } else setIgnoreLevel((level) => Math.max(0, level - 2));
      if (userText.includes("ありがとう")) setAffection((v) => v + 1);
      if (userText.includes("かわいい")) { setAffection((v) => v + 2); setMioState("embarrassed"); }
      if (userText.includes("好き")) { setAffection((v) => v + 3); setMioState("embarrassed"); }
      if (userText.includes("プリン")) setAffection((v) => v + 5);
      if (userText.includes("嬉しい")) setEmotion((v) => ({ ...v, happy: v.happy + 3 }));
      if (userText.includes("疲れ")) setEmotion((v) => ({ ...v, tired: v.tired + 5 }));
      if (userText.includes("不安")) setEmotion((v) => ({ ...v, worried: v.worried + 5 }));
    } catch (reason) {
      setError(errorMessage(reason));
      setMessage(userText);
    } finally {
      setSending(false);
    }
  };

  const saveApiKey = async () => {
    try {
      const result = await window.mioDesktop?.setApiKey(apiKey);
      if (!result) throw new Error("デスクトップアプリから設定してください。");
      setApiConfigured(result.configured); setApiKey(""); setSettingsOpen(false); setError("");
    } catch (reason) { setError(errorMessage(reason)); }
  };

  const exportData = async () => {
    try {
      const result = await window.mioDesktop?.exportData({ chatLog, memory, emotion, affection, summary, playerName: normalizePlayerName(playerName) });
      if (!result) throw new Error("デスクトップアプリから操作してください。");
      setSettingsMessage(result.saved ? "データを書き出しました。" : "書き出しをキャンセルしました。");
    } catch (reason) { setError(errorMessage(reason)); }
  };

  const clearConversationData = () => {
    const accepted = window.confirm("会話履歴、メモ、好感度、感情値をすべて削除します。この操作は元に戻せません。続けますか？");
    if (!accepted) return;
    ["mio-chatlog", "mio-memory", "mio-emotion", "mio-affection", "mio-summary", "mio-ignore-level", "mio-anger-turns"].forEach((key) => localStorage.removeItem(key));
    setChatLog([]);
    setMemory([]);
    setEmotion(defaultEmotion);
    setAffection(0);
    setMioState("normal");
    setSummary("");
    setIgnoreLevel(0);
    setAngerTurnsRemaining(0);
    setSettingsMessage("端末内の会話データを削除しました。");
  };

  const importData = async () => {
    try {
      const result = await window.mioDesktop?.importData();
      if (!result) throw new Error("デスクトップアプリから操作してください。");
      if (!result.imported) { setSettingsMessage("読み込みをキャンセルしました。"); return; }
      const accepted = window.confirm("現在の会話履歴、メモ、好感度、感情値を、選択したデータで置き換えます。続けますか？");
      if (!accepted) { setSettingsMessage("データの復元をキャンセルしました。"); return; }
      setChatLog(result.data.chatLog);
      setMemory(result.data.memory);
      setEmotion(result.data.emotion);
      setAffection(result.data.affection);
      setSummary(result.data.summary);
      setPlayerName(normalizePlayerName(result.data.playerName));
      setMioState("normal");
      setSettingsMessage("データを復元しました。");
    } catch (reason) { setError(errorMessage(reason)); }
  };

  const saveDailyLimit = async () => {
    try {
      const result = await window.mioDesktop?.setDailyLimit(Number(dailyLimit));
      if (!result) throw new Error("デスクトップアプリから操作してください。");
      setUsage(result);
      setDailyLimit(String(result.dailyLimit));
      setSettingsMessage(`日次上限を${result.dailyLimit}回に設定しました。`);
    } catch (reason) { setError(errorMessage(reason)); }
  };

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase("ja-JP");
  const visibleChatLog = normalizedSearch ? chatLog.filter((item) => item.text.toLocaleLowerCase("ja-JP").includes(normalizedSearch)) : chatLog;
  const handleMessageChange = (value: string) => { setMessage(value); lastInteractionRef.current = Date.now(); if (currentState === "dark") darkIdleStartedRef.current = Date.now(); };
  const loadYouTube = async () => {
    try {
      const result = await window.mioDesktop?.resolveYouTube(musicQuery);
      if (!result) throw new Error("デスクトップアプリから操作してください。");
      if (result.kind === "search") {
        const opened = await window.mioDesktop?.openYouTube(musicQuery);
        if (!opened?.opened) throw new Error("YouTube検索を開けませんでした。");
        setError("曲名検索はブラウザで行います。動画URLを貼り付けると、みお内で再生できます。");
        return;
      }
      setYoutubeVideoId(result.videoId);
      setMusicPlaying(false);
      setError("");
    } catch (reason) { setError(errorMessage(reason)); }
  };
  const controlYouTube = (command: "playVideo" | "pauseVideo" | "stopVideo") => {
    youtubePlayerRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: command, args: [] }), "https://www.youtube-nocookie.com");
    setMusicPlaying(command === "playVideo");
  };
  const closeYouTube = () => { setMusicPlaying(false); setYoutubeVideoId(""); };
  const openLegalDocument = async (documentName: "terms" | "privacy" | "notices") => {
    try { await window.mioDesktop?.openLegalDocument(documentName); }
    catch (reason) { setError(errorMessage(reason)); }
  };
  const acceptBetaTerms = () => {
    localStorage.setItem("mio-consent-version", consentVersion);
    localStorage.setItem("mio-consent-at", new Date().toISOString());
    setConsentAccepted(true);
  };
  const t = uiTranslations[language];
  const stateNames = localizedStateNames[language] ?? names;

  return <main className="app-shell" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
    {qaMode && <div className="qa-banner" role="status">{qaQuitTriggered ? "QA: 30分放置後の終了処理を確認しました" : "Browser QA mode — 時間60倍速・OpenAI APIへ接続しません"}</div>}
    <aside className="profile">
      <header><h1>みお</h1><div className="header-actions"><label className="language-picker"><span>Language</span><select value={language} onChange={(event) => setLanguage(event.target.value as LanguageCode)} aria-label="Conversation language">{languageOptions.map(({ code, label }) => <option key={code} value={code}>{label}</option>)}</select></label><button className="quiet" onClick={() => setSettingsOpen(true)}>{t.settings}</button></div></header>
      <div className="portrait-stage">
        <img className="portrait portrait-base" src={images[currentState]} alt={`Mio - ${stateNames[currentState] ?? names[currentState]}`} />
        <img className={`portrait portrait-active${activePortrait ? " visible" : ""}`} src={activePortrait || "./mio-normal.png"} alt="" aria-hidden="true" />
      </div>
      <div className="status"><span className="status-dot" />{stateNames[currentState] ?? names[currentState]}</div>
      <p className="greeting">{t.greeting.replaceAll("兄さん", normalizePlayerName(playerName))}</p>
      <details className="voice-settings"><summary>🔊 Windows音声読み上げ</summary><p>Windows搭載音声でみおの返答を読み上げます。追加のAPI料金はかかりません。</p><label className="toggle-label"><input type="checkbox" checked={ttsEnabled} onChange={(event) => { setTtsEnabled(event.target.checked); if (!event.target.checked) { window.speechSynthesis?.cancel(); setIsSpeaking(false); } }} />返答の読み上げを有効にする</label><label>使用する音声<select value={ttsVoice} onChange={(event) => setTtsVoice(event.target.value)}><option value="">Windowsの既定音声</option>{ttsVoices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}（{voice.lang}）</option>)}</select></label><label>読み上げ速度：{ttsRate.toFixed(1)}倍<input type="range" min="0.5" max="2" step="0.1" value={ttsRate} onChange={(event) => setTtsRate(Number(event.target.value))} /></label><label>音量：{Math.round(ttsVolume * 100)}%<input type="range" min="0" max="1" step="0.05" value={ttsVolume} onChange={(event) => setTtsVolume(Number(event.target.value))} /></label><button className="quiet" onClick={() => speakText(`こんにちは、${normalizePlayerName(playerName)}。みおだよ。`, true)}>音声を試す</button><small>利用可能な音声はWindowsの言語・音声設定により異なります。</small></details>
      <section className="music-control"><strong>YouTube音楽</strong><input type="text" maxLength={500} value={musicQuery} onChange={(event) => setMusicQuery(event.target.value)} placeholder="YouTube動画URL（曲名入力はブラウザ検索）" /><div><button disabled={!musicQuery.trim()} onClick={() => void loadYouTube()}>URLを読み込む／曲名検索</button></div>{youtubeVideoId && <div className="youtube-mini-player"><iframe ref={youtubePlayerRef} title="YouTube mini player" src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId}?enablejsapi=1&playsinline=1&rel=0&origin=https%3A%2F%2Fmio.local`} allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /><div className="youtube-controls"><button onClick={() => controlYouTube("playVideo")}>再生</button><button className="quiet" onClick={() => controlYouTube("pauseVideo")}>一時停止</button><button className="quiet" onClick={() => controlYouTube("stopVideo")}>停止</button><button className="quiet" onClick={closeYouTube}>閉じる</button></div></div>}<small>動画URLはみお内で再生します。曲名検索のみ既定ブラウザを開きます。</small></section>
      <section><strong>{t.affection}</strong><span>{affection}</span></section>
      <section className="usage-summary"><strong>{t.usage}</strong>{usage ? <div><span>{usage.requests} / {usage.dailyLimit} {t.requests}</span><small>{usage.totalTokens.toLocaleString(language)} tokens</small><small>{t.estimate} ${usage.estimatedCostUsd.toFixed(4)}</small></div> : <span>{t.loading}</span>}</section>
      <section><strong>{t.memo}</strong>{memory.length === 0 ? <p>{t.noMemory}</p> : <ul>{memory.map((item, index) => <li key={`${item}-${index}`}><span>{item}</span><button aria-label={`${item} remove`} onClick={() => setMemory((prev) => prev.filter((_, i) => i !== index))}>×</button></li>)}</ul>}</section>
      {summary && <details className="summary"><summary>{t.summary}</summary><p>{summary}</p></details>}
    </aside>
    <section className="chat-panel">
      <div className="chat-toolbar"><label>{t.search}<input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t.keyword} /></label>{searchQuery && <span>{visibleChatLog.length}</span>}</div>
      <div className="chat-log" aria-live="polite">
        {chatLog.length === 0 && <div className="empty"><strong>{t.waiting.replaceAll("兄さん", normalizePlayerName(playerName))}</strong><span>{t.start}</span></div>}
        {chatLog.length > 0 && visibleChatLog.length === 0 && <div className="empty"><strong>{t.notFound}</strong><span>{t.retrySearch}</span></div>}
        {visibleChatLog.map((chat, index) => { const showDate = index === 0 || dateLabel(visibleChatLog[index - 1].createdAt) !== dateLabel(chat.createdAt); return <div className="message-group" key={`${chat.createdAt ?? "legacy"}-${index}`}>{showDate && <div className="date-separator"><span>{dateLabel(chat.createdAt)}</span></div>}<div className={`row ${chat.speaker === "兄さん" ? "user" : "mio"}`}><div className="bubble"><span>{chat.text}</span>{timeLabel(chat.createdAt) && <time dateTime={chat.createdAt}>{timeLabel(chat.createdAt)}</time>}</div></div></div>; })}
        {sending && <div className="row mio"><div className="bubble typing">{t.thinking}</div></div>}
        <div ref={chatEndRef} />
      </div>
      {error && <div className="error" role="alert">{error}<button onClick={() => setError("")}>{t.close}</button></div>}
      <div className="composer"><textarea value={message} maxLength={4000} rows={2} disabled={sending} onChange={(e) => handleMessageChange(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }} placeholder={t.placeholder} /><button disabled={sending || !message.trim()} onClick={() => void sendMessage()}>{t.send}</button></div>
    </section>
    {settingsOpen && <div className="modal-backdrop" role="presentation"><div className="modal" role="dialog" aria-modal="true" aria-labelledby="settings-title"><h2 id="settings-title">設定</h2><p>APIキーはWindowsの暗号化機能で保護されます。会話時には直近の履歴とメモがOpenAI APIへ送信されます。</p><label>みおからの呼ばれ方（30文字まで）<input type="text" maxLength={30} value={playerName} onChange={(event) => setPlayerName(event.target.value)} onBlur={() => setPlayerName(normalizePlayerName(playerName))} placeholder="兄さん" /></label><label>OpenAI APIキー<input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={apiConfigured ? "設定済み（変更時のみ入力）" : "sk-..."} /></label><div className="api-actions">{apiConfigured && <button className="danger" onClick={async () => { await window.mioDesktop?.clearApiKey(); setApiConfigured(false); setSettingsMessage("APIキーを削除しました。"); }}>APIキーを削除</button>}<button disabled={!apiKey.trim()} onClick={() => void saveApiKey()}>APIキーを保存</button></div><div className="proactive-settings"><h3>自発的な呼びかけ</h3><p>操作がないと、みおが料金のかからない定型文で話しかけます。返事がない状態が続くと少しずつ不穏になります。</p><label className="toggle-label"><input type="checkbox" checked={proactiveEnabled} onChange={(event) => { setProactiveEnabled(event.target.checked); lastInteractionRef.current = Date.now(); }} />自発的な呼びかけを有効にする</label><label>最初と次の呼びかけまでの時間（1〜120分）<input type="number" min="1" max="120" value={idleMinutes} onChange={(event) => { setIdleMinutes(event.target.value); lastInteractionRef.current = Date.now(); }} /></label><label className="toggle-label"><input type="checkbox" checked={darkAutoQuitEnabled} onChange={(event) => { setDarkAutoQuitEnabled(event.target.checked); darkIdleStartedRef.current = Date.now(); }} />ヤン状態を30分放置したら完全終了する</label><small>現在の無視レベル: {ignoreLevel} / 5　怒り維持: {angerTurnsRemaining}会話</small></div><div className="usage-settings"><h3>API使用量</h3><p>このアプリ内の日次送信回数を制限します。概算料金は実際の請求額と異なる場合があります。</p><label>1日の送信上限（1〜1000回）<input type="number" min="1" max="1000" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} /></label><button onClick={() => void saveDailyLimit()}>上限を保存</button>{usage && <small>単価確認日: {usage.pricing.checkedAt} / {usage.pricing.model}</small>}</div><div className="data-management"><h3>データ管理</h3><p>会話履歴、メモ、好感度、感情値はこの端末内に保存されています。JSON形式で保存・復元したり、端末から削除できます。</p><div><button className="quiet" onClick={() => void exportData()}>書き出す</button><button className="quiet" onClick={() => void importData()}>読み込んで復元</button><button className="danger" onClick={clearConversationData}>すべて削除</button></div></div><div className="legal-settings"><h3>法務・ライセンス</h3><p>初回同意後も、各文書をいつでも確認できます。</p><div className="legal-actions"><button className="quiet" onClick={() => void openLegalDocument("terms")}>利用規約</button><button className="quiet" onClick={() => void openLegalDocument("privacy")}>プライバシーポリシー</button><button className="quiet" onClick={() => void openLegalDocument("notices")}>第三者ライセンス</button></div></div>{appInfo && <div className="about"><h3>このアプリについて</h3><dl><div><dt>バージョン</dt><dd>{appInfo.version}</dd></div><div><dt>運営者</dt><dd>{appInfo.operator}</dd></div><div><dt>問い合わせ</dt><dd>{appInfo.contact}</dd></div><div><dt>提供条件</dt><dd>{appInfo.distribution}</dd></div><div><dt>製品版方針</dt><dd>{appInfo.businessModel}</dd></div><div><dt>環境</dt><dd>{appInfo.platform} {appInfo.arch}</dd></div><div><dt>Electron</dt><dd>{appInfo.electron}</dd></div><div><dt>APIキー</dt><dd>{appInfo.apiKeyConfigured ? "設定済み" : "未設定"}</dd></div><div><dt>暗号化</dt><dd>{appInfo.encryptionAvailable ? "利用可能" : "利用不可"}</dd></div></dl></div>}{settingsMessage && <p className="settings-message" role="status">{settingsMessage}</p>}<div className="modal-actions"><button className="quiet" onClick={() => { setSettingsOpen(false); setSettingsMessage(""); }}>閉じる</button></div></div></div>}
    {!consentAccepted && <div className="modal-backdrop consent-backdrop" role="presentation"><div className="modal consent-modal" role="dialog" aria-modal="true" aria-labelledby="consent-title"><h2 id="consent-title">β版を利用する前に</h2><p>「みお」は日本国内の18歳以上のβテスト参加者へ無料で提供しています。OpenAI APIの料金は、登録したAPIキーの所有者に発生します。</p><div className="legal-actions"><button className="quiet" onClick={() => void openLegalDocument("terms")}>利用規約を開く</button><button className="quiet" onClick={() => void openLegalDocument("privacy")}>プライバシーポリシーを開く</button><button className="quiet" onClick={() => void openLegalDocument("notices")}>第三者ライセンス</button></div><label className="consent-check"><input type="checkbox" checked={ageConfirmed} onChange={(event) => setAgeConfirmed(event.target.checked)} />私は18歳以上で、日本国内のβテスト参加者です。</label><label className="consent-check"><input type="checkbox" checked={termsConfirmed} onChange={(event) => setTermsConfirmed(event.target.checked)} />利用規約とプライバシーポリシーを確認し、β版であることに同意します。</label><button className="consent-submit" disabled={!ageConfirmed || !termsConfirmed} onClick={acceptBetaTerms}>同意して始める</button><small>同意しない場合は、通知領域の「みお」を右クリックして終了してください。</small></div></div>}
  </main>;
}

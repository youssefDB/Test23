
import type { CoverData, Chapter } from './types';

export const COVER_DATA: CoverData = {
  title: "البيت الذي لا يقصده",
  description: "تجربة رعب تفاعلية حيث كل قرار تتخذه يكتب فصلاً جديدًا في مصيرك المظلم. القصة، الصور، والأصوات كلها من صنع الذكاء الاصطناعي. هل أنت مستعد لدخول البيت؟",
  image_prompt: "A haunting, derelict Victorian house at night, shrouded in mist, with a single dim light in an upper window, photorealistic, horror, dark fantasy, cinematic lighting."
};

export const INITIAL_CHAPTER: Chapter = {
  title: "الفصل الأول: الدعوة",
  scene: "تجد نفسك واقفاً أمام بوابة حديدية صدئة وعملاقة، يلتهمها اللبلاب المتسلق. خلفها، يمتد ممر مظلم يؤدي إلى قصر قديم تلوح أبراجه في الأفق كأصابع هيكل عظمي تمتد نحو السماء الملبدة بالغيوم. الهواء ثقيل ورطب، ورائحة التراب المتعفن تملأ أنفك.",
  dialogue: null,
  image_prompt: "A rusty, imposing iron gate in front of a dark, overgrown garden leading to a haunted mansion at dusk, pov, cinematic, horror style of Guillermo del Toro.",
  choices: [
    "أدفع البوابة وأدخل",
    "أبحث عن طريق آخر حول السياج",
    "أستدير وأغادر فوراً"
  ]
};

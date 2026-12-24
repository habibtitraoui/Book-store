import type { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './crypto';
import { normalizeArabic } from './format';

type SeedBook = {
  slug: string;
  title: string;
  author: string;
  translator?: string;
  publisher: string;
  isbn: string;
  pages: number;
  category: string;
  price: number; // JOD
  compareAt?: number;
  stock: number;
  coverStyle: string;
  featured?: boolean;
  bestseller?: boolean;
  popularity: number;
  daysAgo: number;
  short: string;
  description: string;
};

const CATEGORIES = [
  { slug: 'arabic-novels', name: 'الرواية العربية', description: 'أصوات السرد العربي المعاصر والكلاسيكي، من الواقعية إلى الخيال.', color: '#173C33', icon: 'book' },
  { slug: 'world-literature', name: 'الأدب العالمي', description: 'روائع الأدب العالمي بترجمات عربية مختارة بعناية.', color: '#1E334D', icon: 'globe' },
  { slug: 'philosophy', name: 'الفلسفة والفكر', description: 'كتب تُفتح معها أبواب التأمل والسؤال والتفكير العميق.', color: '#4B2B42', icon: 'sparkles' },
  { slug: 'history', name: 'التاريخ والسير', description: 'توثيق الماضي وقراءة مسارات الأğمم والأفراد.', color: '#9D5133', icon: 'landmark' },
  { slug: 'self-development', name: 'التنمية وتطوير الذات', description: 'معرفة عملية لبناء عادات أفضل وحياة أكثر توازناً.', color: '#4A5636', icon: 'compass' },
  { slug: 'children', name: 'الأطفال واليافعين', description: 'قصص ومغامرات تنمّي الخيال وتُحبّب الصغار في القراءة.', color: '#8B4E56', icon: 'smile' },
  { slug: 'science', name: 'العلوم والمعرفة', description: 'تبسيط العلوم وتقريبها من القارئ اليومي.', color: '#254B63', icon: 'atom' },
  { slug: 'poetry', name: 'الشعر والنصوص', description: 'دواوين ونصوص أدبية تُقرأ مرتين.', color: '#6A4B37', icon: 'feather' },
];

const BOOKS: SeedBook[] = [
  {
    slug: 'zill-al-arz', title: 'ظلّ الأرز', author: 'سلمى خضرا', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-01-3', pages: 312,
    category: 'arabic-novels', price: 11.5, compareAt: 14, stock: 24, coverStyle: 'emerald', featured: true, bestseller: true, popularity: 98, daysAgo: 12,
    short: 'رواية عن الذاكرة والعودة، حيث تتحول قرية جبلية إلى مرآة لأسئلة الهوية والانتماء.',
    description: 'في ظلّ أرزٍ عتيق على سفح جبلٍ شمالي، تعود «مريم» إلى بيت جدّتها بعد غيابٍ دام عشرين عاماً، لتجد في الأدراج رسائل لم تُفتح، وصوراً لم تُعلّق، وحكاياتٍ ظلّت تنتظر من يرويها.\n\nتنسج سلمى خضرا سرداً هادئاً ومشبعاً بالتفاصيل، تمزج بين هموم الجيل الذي هاجر وهموم الجيل الذي بقي، لتقدّم رواية عن الحنين لا بوصفه حزناً، بل بوصفه طريقةً أخرى لفهم الحاضر.\n\nرواية تُقرأ ببطء، وتُترك في الذاكرة طويلاً.',
  },
  {
    slug: 'miat-am-min-al-uzla', title: 'مئة عام من العزلة', author: 'غابرييل غارثيا ماركيث', translator: 'صلاح علم الدين', publisher: 'دار المدى', isbn: '978-9957-452-02-0', pages: 448,
    category: 'world-literature', price: 13.75, stock: 18, coverStyle: 'terracotta', featured: true, bestseller: true, popularity: 96, daysAgo: 120,
    short: 'ملحمة ماكوندو: تاريخ عائلة بوينديا على مدى قرنٍ من العجب والوحدة.',
    description: 'منذ أن أسّس خوزيه أركاديو بوينديا بلدة ماكوندو، تتابعت الأجيال والأسئلة والأحلام المستحيلة في بيتٍ واحدٍ يفيض بالغبار والذكريات.\n\nتُعدّ هذه الرواية واحدة من أكثر الأعمال ترجمةً وتأثيراً في الأدب العالمي، إذ تمزج الواقعية السحرية بالتاريخ السياسي والأسطورة، وتضع القارئ أمام تأمّلٍ عميق في معنى الزمن وتكرار الأخطاء البشرية.\n\nترجمة عربية رصينة تُحافظ على إيقاع النص الأصلي وروحه.',
  },
  {
    slug: 'al-thulathiyya', title: 'الثلاثية', author: 'نجيب محفوظ', publisher: 'دار الشروق', isbn: '978-9957-452-03-7', pages: 624,
    category: 'arabic-novels', price: 16, compareAt: 19, stock: 15, coverStyle: 'navy', bestseller: true, popularity: 94, daysAgo: 90,
    short: 'بين القصرين، قصر الشوق، السكرية: سيرة أسرة مصرية وتاريخ أمة في القرن العشرين.',
    description: 'تتبّع الثلاثية حياة أسرة السيد أحمد عبد الجواد في القاهرة عبر ثلاثة أجزاء، من أوائل القرن العشرين حتى أواسطه، ما بين التقاليد والحداثة، والhouse والشارع، والفرد والمجتمع.\n\nعملٌ تأسيسي في الرواية العربية، يجمع بين دقة الملاحظة الاجتماعية وعمق التحليل النفسي، ويمنح القارئ لوحةً واسعةً عن التحولات التي مرّت بها المنطقة.',
  },
  {
    slug: 'rasail-ila-shaira-shabba', title: 'رسائل إلى شاعرة شابة', author: 'راينر ماريا ريلكه', translator: 'أمل الجبوري', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-04-4', pages: 168,
    category: 'philosophy', price: 9.25, stock: 30, coverStyle: 'sand', featured: true, popularity: 87, daysAgo: 8,
    short: 'عشر رسائل عن الشجاعة والوحدة والكتابة، تwrites إلى كلّ من يحمل سؤالاً مفتوحاً.',
    description: 'كتب ريلكه هذه الرسائل إلى شابةٍ تسأله عن معنى أن يكون المرء شاعراً، فجاءت أجوبته مرآةً لكلّ من يبحث عن صوته الخاص وسط ضجيج العالم.\n\nكتابٌ صغير الحجم، كبير الأثر، يُفتح في أوقات التردّد ويُعاد قراءته كلّما احتاج القارئ إلى هدوءٍ وثقة.',
  },
  {
    slug: 'fann-al-hudu', title: 'فنّ الهدوء', author: 'دانيال كليم', translator: 'هبة الخصيبي', publisher: 'دار أثر', isbn: '978-9957-452-05-1', pages: 224,
    category: 'self-development', price: 10.5, compareAt: 13, stock: 42, coverStyle: 'olive', bestseller: true, popularity: 91, daysAgo: 25,
    short: 'كيف نستعيد التركيز في عالمٍ لا يتوقف عن إشغالنا؟',
    description: 'يعالج الكتاب العلاقة بين الانتباه والهدوء بأسلوبٍ عملي بعيد عن الوعظ، مستنداً إلى أبحاث علم الأعصاب وتجارب الحياة اليومية.\n\nيقدّم تمارين بسيطة لإعادة ترتيب الأولويات، وتقليل الضجيج الرقمي، واستعادة القدرة على القراءة العميقة والعمل المتقن.',
  },
  {
    slug: 'tarikh-al-urdun-al-muasir', title: 'تاريخ الأردن: من الإمارة إلى المملكة', author: 'د. سامي العبادي', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-06-8', pages: 396,
    category: 'history', price: 15, stock: 12, coverStyle: 'ink', featured: true, popularity: 83, daysAgo: 40,
    short: 'قراءة تاريخية موثّقة لمسار الدولة الأردنية وتحوّلاتها السياسية والاجتماعية.',
    description: 'يستعرض الكتاب المحطات الأساسية في تاريخ الأردن الحديث، اعتماداً على الوثائق والمراجع الأرشيفية، مع عنايةٍ بالتحولات الاقتصادية والتعليمية والاجتماعية.\n\nمرجعٌ مناسب للباحثين والطلبة ولكلّ قارئٍ يرغب في فهم السياق التاريخي للبلاد.',
  },
  {
    slug: 'a-id-al-huwayda', title: 'العودة إلى هوى', author: 'ليلى الأطرش', publisher: 'دار الآداب', isbn: '978-9957-452-07-5', pages: 276,
    category: 'arabic-novels', price: 9.75, stock: 0, coverStyle: 'plum', popularity: 76, daysAgo: 200,
    short: 'حكاية امرأةٍ تعيد ترتيب ذكرياتها بين بيتٍ قديم ومدينةٍ لا تعرفها.',
    description: 'رواية عن المسافة بين ما نتذكّره وما نعيشه، تتبع بطلةً تعود إلى مسقط رأسها لتكتشف أنّ البيوت لا تتغيّر، بل نحن من نكبر فوقها.\n\nنصٌّ رقيق اللغة، مكتوب بنَفَسٍ شاعري يلامس تفاصيل الحياة اليومية.',
  },
  {
    slug: 'a-idila-hayfa', title: 'عائد إلى حيفا', author: 'غسان كنفاني', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-08-2', pages: 128,
    category: 'arabic-novels', price: 7.5, stock: 35, coverStyle: 'terracotta', bestseller: true, popularity: 92, daysAgo: 150,
    short: 'سعيد وصفية يعبران الخط الأخضر بحثاً عن ابنٍ تركاه قبل عشرين عاماً.',
    description: 'واحدة من أكثر الروايات العربية تأثيراً، تضع القارئ أمام مفارقةٍ إنسانيةٍ موجعة حين يواجه الأب طفله الذي كبر في بيتٍ آخر بلغةٍ أخرى.\n\nبلغةٍ مباشرةٍ وصادقة، يحوّل غسان كنفاني السؤال السياسي إلى سؤالٍ إنسانيّ لا يُجاب عنه بسهولة.',
  },
  {
    slug: 'diwan-al-mutanabbi', title: 'ديوان المتنبي', author: 'أبو الطيب المتنبي', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-09-9', pages: 512,
    category: 'poetry', price: 18, stock: 9, coverStyle: 'ink', featured: true, popularity: 85, daysAgo: 60,
    short: 'الديوان الكامل مع شرحٍ مبسّط وتخريجٍ للقصائد.',
    description: 'يجمع هذا الإصدار قصائد المتنبي كاملةً مع مقدمةٍ تاريخية وشرحٍ للغريب من الألفاظ، ليكون مدخلاً مناسباً للقارئ المعاصر إلى شعرٍ صار مرجعاً للبلاغة والفخر والحكمة.\n\nطباعةٌ أنيقة بورقٍ فاخر وغلافٍ فني مستوحى من الخط العربي.',
  },
  {
    slug: 'hikayat-sindibad', title: 'حكايات السندباد البحّار', author: 'إعداد: مكتبة الأفق', publisher: 'مكتبة الأفق', isbn: '978-9957-452-10-5', pages: 184,
    category: 'children', price: 8.25, compareAt: 10.5, stock: 28, coverStyle: 'navy', featured: true, popularity: 79, daysAgo: 5,
    short: 'مغامراتٌ بحرية مُعاد صياغتها بلغةٍ سهلةٍ للأطفال، برسومٍ ملوّنة.',
    description: 'يُقدّم هذا الكتاب حكايات السندباد في طبعاتٍ مناسبةٍ للقرّاء الصغار، مع مفرداتٍ مبسّطة وأسئلةٍ في نهاية كلّ فصلٍ لتشجيع الحوار والتخيّل.\n\nمناسبٌ للقراءة العائلية وللمكتبات المدرسية.',
  },
  {
    slug: 'rahla-nur-fi-maktabat-al-nujum', title: 'رحلة نور في مكتبة النجوم', author: 'هدى جبر', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-11-2', pages: 96,
    category: 'children', price: 6.75, stock: 20, coverStyle: 'plum', popularity: 71, daysAgo: 3,
    short: 'قصةُ طفلةٍ تكتشف أنّ كلّ كتابٍ هو بابٌ إلى عالمٍ جديد.',
    description: 'تأخذ «نور» قارئها في رحلةٍ ليليةٍ داخل مكتبةٍ سحرية، حيث تتحدث الكتب وتقودها النجوم إلى معاني الصداقة والفضول وحبّ المعرفة.\n\nقصةٌ مُصوّرة بأسلوبٍ دافئ يُشجّع الأطفال على القراءة المستقلة.',
  },
  {
    slug: 'al-kimya-fi-hayatina', title: 'الكيمياء في حياتنا اليومية', author: 'د. مازن الحوراني', publisher: 'دار المعرفة العلمية', isbn: '978-9957-452-12-9', pages: 240,
    category: 'science', price: 12, stock: 16, coverStyle: 'olive', popularity: 68, daysAgo: 75,
    short: 'من الصابون إلى البطارية: كيف تعمل الكيمياء حولنا في كلّ لحظة؟',
    description: 'يشرح المؤلف المفاهيم الكيميائية عبر أمثلةٍ مألوفة من المطبخ والمنزل والبيئة، بأسلوبٍ يخلو من التعقيد ويُبقي الدقة العلمية حاضرة.\n\nمناسبٌ لطلبة المدارس وللقارئ الفضولي الذي يريد فهم العالم من حوله.',
  },
  {
    slug: 'al-tafkir-al-bati-wal-sari', title: 'التفكير، السريع والبطيء', author: 'دانيال كانeman', translator: 'عبد الجليل الحسن', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-13-6', pages: 560,
    category: 'philosophy', price: 19.5, stock: 7, coverStyle: 'sand', popularity: 88, daysAgo: 45,
    short: 'كيف يتّخذ العقل قراراته، ولماذا نخطئ أحياناً ونحن واثقون؟',
    description: 'يستعرض الكتاب نموذجي التفكير السريع الحدسي والتفكير البطيء المتأنّي، ويكشف عن الانحيازات المعرفية التي تؤثر في أحكامنا اليومية، من الاختيارات الصغيرة إلى القرارات المصيرية.\n\nترجمةٌ واضحةٌ تُدعّمها أمثلةٌ عملية تساعد القارئ على تطبيق الأفكار مباشرة.',
  },
  {
    slug: 'fann-al-iqna-wal-tafawud', title: 'فنّ الإقناع والتفاوض', author: 'د. خالد المنصور', publisher: 'دار أثر', isbn: '978-9957-452-14-3', pages: 208,
    category: 'self-development', price: 10, compareAt: 12.5, stock: 22, coverStyle: 'terracotta', popularity: 74, daysAgo: 18,
    short: 'مهارات الحوار وبناء التوافق في العمل والحياة، بخطواتٍ قابلةٍ للتطبيق.',
    description: 'يقدّم الكتاب إطاراً عملياً للتفاوض القائم على المصالح لا المواقف، مع تمارين على الإصغاء وطرح الأسئلة وإدارة الخلافات بهدوء.\n\nمناسبٌ لروّاد الأعمال ومديري الفرق وكلّ من يريد تحسين تواصله اليومي.',
  },
  {
    slug: 'tarikh-al-harir', title: 'طريق الحرير: تاريخ التجارة والثقافة', author: 'بيتر فرانكوبان', translator: 'سامر العودات', publisher: 'دار المدى', isbn: '978-9957-452-15-0', pages: 480,
    category: 'history', price: 17.25, stock: 11, coverStyle: 'navy', popularity: 80, daysAgo: 100,
    short: 'كيف ربطت القوافل بين الشرق والغرب، ونقلت معها الأفكار والفنون والعلوم؟',
    description: 'رحلةٌ تاريخيةٌ ممتعة على امتداد طرق القوافل القديمة، تتتبّع تبادل البضائع والمعارف بين الحضارات على مدى ألفي عام.\n\nكتابٌ يكشف أنّ التاريخ ليس مجموعةً من المعارك، بل شبكةٌ من اللقاءات والتبادل الإنساني.',
  },
  {
    slug: 'warsha-al-kitaba', title: 'ورشة الكتابة الإبداعية', author: 'سارة العبدالله', publisher: 'مكتبة الأفق', isbn: '978-9957-452-16-7', pages: 176,
    category: 'poetry', price: 9, stock: 26, coverStyle: 'rose', popularity: 66, daysAgo: 2,
    short: 'دليلٌ تطبيقي لبناء نصٍّ أدبيّ من الفكرة الأولى حتى الصياغة الأخيرة.',
    description: 'تقود الكاتبة القارئ عبر تمارين مدرّجة لتطوير الحبكة والشخصيات واللغة، مع نماذجَ من نصوصٍ عربية معاصرة تُحلَّل سطراً بسطر.\n\nمرجعٌ عملي لمن يريد أن يبدأ الكتابة بثقةٍ واستمرارية.',
  },
  {
    slug: 'anashid-al-tufula', title: 'أناشيد الطفولة', author: 'نادية ناصر', publisher: 'مكتبة الأفق', isbn: '978-9957-452-17-4', pages: 88,
    category: 'poetry', price: 6.5, stock: 4, coverStyle: 'rose', popularity: 61, daysAgo: 140,
    short: 'قصائدُ نثريةٌ دافئة عن الطفولة والشتاء والحدائق الصغيرة.',
    description: 'مجموعةٌ شعريةٌ بنبرةٍ هادئة تحتفي بتفاصيل الطفولة البسيطة، وتصلح للقراءة العائلية وللإهداء.\n\nطبعةٌ فنية بغلافٍ منسوجٍ وورقٍ فاخر.',
  },
  {
    slug: 'al-insan-wal-ma-na', title: 'الإنسان والمعنى', author: 'فيكتور فرانكل', translator: 'إيمان العتيبي', publisher: 'دار الأفق للنشر', isbn: '978-9957-452-18-1', pages: 192,
    category: 'philosophy', price: 11, stock: 19, coverStyle: 'emerald', popularity: 89, daysAgo: 33,
    short: 'كيف يمنح الإنسان حياته معنى حتى في أصعب الظروف؟',
    description: 'يجمع الكتاب بين التأمل الفلسفي والتجربة الإنسانية، ليقترح أنّ المعنى لا يُنتظر بل يُكتشف عبر المسؤولية والاختيار والعلاقة مع الآخرين.\n\nعملٌ يترك أثراً عميقاً في قرّاء البحث عن الهدف والطمأنينة.',
  },
];

const ARTICLES = [
  {
    slug: 'kayfa-takhtar-kitaban-yastaheeq-al-waqt',
    title: 'كيف تختار كتاباً يستحق وقتك؟',
    excerpt: 'دليلٌ عملي للبحث عن القراءة التي تُغيّر نظرتك لا التي تملأ وقتك فقط.',
    category: 'أدلة القراءة', author: 'فريق تحرير مكتبة الأفق', coverStyle: 'emerald', status: 'PUBLISHED', daysAgo: 4,
    content: ['يبدأ اختيار الكتاب الجيد بسؤالٍ بسيط: ما الذي أريد أن أفهمه أو أشعر به اليوم؟ حين نجيب عن هذا السؤال بصدق، يصبح العثور على النصّ المناسب أسهل بكثير من تتبّع قوائم الأكثر مبيعاً وحدها.',
      'انظر إلى لغة الكتاب قبل موضوعه؛ فالترجمة الدقيقة والصياغة الواضحة علامتان على احترام القارئ. ثم اقرأ الصفحة الأولى بتمهّل، فهي غالباً ما تكشف إيقاع العمل ونبرته.',
      'ولا بأس أن تترك كتاباً لا يناسبك بعد عشرين صفحة. الوقت الذي تقضيه في القراءة وقتٌ ثمين، والكتاب الجيد هو الذي يُبقيك حاضراً فيه، لا الذي يُشعرك بالواجب.'],
  },
  {
    slug: 'qira-a-fi-zill-al-arz',
    title: 'قراءة في «ظلّ الأرز»: حين تكون الذاكرة مكاناً',
    excerpt: 'مراجعةٌ أدبية لروايةٍ تجعل من القرية والبيت والرسائل شخصياتٍ تتكلّم.',
    category: 'مراجعات كتب', author: 'ريم العيسى', coverStyle: 'terracotta', status: 'PUBLISHED', daysAgo: 10,
    content: ['لا تُكتب الذاكرة في «ظلّ الأرز» بوصفها استرجاعاً للماضي، بل بوصفها مكاناً يسكنه الحاضر أيضاً. كلّ درجٍ تفتحه مريم يعيد ترتيب العلاقة بين ما رحل وما بقي.',
      'تميّز الرواية باقتصادٍ لغويّ لافت؛ فالجملة قصيرةٌ لكنها تحمل طبقاتٍ من الدلالة، والوصف لا يطغى على الحدث بل يخدمه، ما يمنح النصّ شفافيةً تشبه ضوء الصباح على الأرز.',
      'إنّها روايةٌ تُوصى بها لمن يحبّ السرد الهادئ الذي يترك للقارئ مساحةً ليُكمله بخياله.'],
  },
  {
    slug: 'dalil-qira-at-al-atfal',
    title: 'دليل اختيار الكتب للأطفال بحسب المرحلة العمرية',
    excerpt: 'معايير عملية تساعد الأهل على بناء مكتبة منزلية تُحبّب الصغار في القراءة.',
    category: 'أدلة القراءة', author: 'هدى جبر', coverStyle: 'navy', status: 'PUBLISHED', daysAgo: 16,
    content: ['في سنوات الطفولة الأولى، تكون الصورة واللغة الإيقاعية أهمّ من الحبكة؛ فالكتاب الذي يُقرأ بصوتٍ دافئ مراراً يبني ارتباطاً عاطفياً بالورقة والحرف.',
      'ومع دخول الطفل المدرسة، يصبح من المفيد تنويع المكتبة بين القصص الخيالية والكتب العلمية المبسّطة والسير المصوّرة، ليكتشف أنّ القراءة ليست نوعاً واحداً.',
      'الأهمّ من عدد الكتب هو الاستمرارية: عشر دقائق قراءةٍ يوميةٍ مع الأهل تصنع عادةً تدوم أكثر من أيّ حملة تشجيع مؤقتة.'],
  },
  {
    slug: 'hiwar-maa-al-mutarjim',
    title: 'حين تُترجم الرواية: عن صوت النصّ في لغةٍ أخرى',
    excerpt: 'لماذا الترجمة الأدبية فنٌّ إعادة خلقٍ لا نقلٍ للكلمات؟',
    category: 'لقاءات وحوارات', author: 'فريق تحرير مكتبة الأفق', coverStyle: 'plum', status: 'PUBLISHED', daysAgo: 22,
    content: ['يواجه المترجم الأدبي سؤالاً لا ينتهي: هل أحافظ على غرابة النصّ الأصلي أم أُقرّبه من قارئي؟ الإجابة نادراً ما تكون خياراً واحداً، بل توازناً دقيقاً بين الأمانة والإقناع.',
      'في الأعمال التي تعتمد على الإيقاع والتلميح، قد يكون اختيار كلمةٍ عربيةٍ مألوفة أصدقَ من نقحرةٍ تحافظ على شكل الجملة الأجنبية وتُفقدها روحها.',
      'لهذا نحرص في مكتبة الأفق على تسليط الضوء على المترجمين في بطاقات الكتب، فهم شركاءٌ أساسيون في صناعة تجربة القراءة.'],
  },
  {
    slug: 'kutub-tousa-bil-qira-a-fi-al-shita',
    title: 'خمسة كتب تُوصى بها لقراءات الشتاء',
    excerpt: 'قائمةٌ مختارة تجمع بين الرواية الهادئة والتأمل والسيرة.',
    category: 'قوائم قراءة', author: 'سارة العبدالله', coverStyle: 'olive', status: 'PUBLISHED', daysAgo: 30,
    content: ['للشتاء إيقاعٌ مختلف، يميل إلى الجلسات الطويلة والكتاب الذي يُقرأ على مهل. اخترنا لكم خمسة عناوين تجمع بين الدفء والعمق.',
      '«ظلّ الأرز» لسلمى خضرا، و«رسائل إلى شاعرة شابة» لريلكه، و«الإنسان والمعنى» لفيكتور فرانكل، و«تاريخ الأردن» للدكتور سامي العبادي، و«فنّ الهدوء» لدانيال كليم.',
      'يمكنكم الاطلاع على هذه العناوين في قسم «قوائم القراءة» أسفل المقال، وإضافتها مباشرةً إلى سلتكم.'],
  },
  {
    slug: 'masqoodat-al-maktaba-al-thaqafi',
    title: 'عن فكرة المكتبة: لماذا ما زال الكتاب الورقي حاضراً؟',
    excerpt: 'تأمّلٌ في العلاقة بين الورقة والشاشة، وما الذي لا يُختزل في القراءة الرقمية.',
    category: 'مقال أدبي', author: 'فريق تحرير مكتبة الأفق', coverStyle: 'sand', status: 'DRAFT', daysAgo: 1,
    content: ['ليس الخلاف بين الكتاب الورقي والرقمي خلافاً بين قديمٍ وجديد، بل بين طريقتين في الحضور مع النصّ.',
      'الورقة تمنح القراءة حدوداً ماديةً هادئة: عدد الصفحات، رائحة الحبر، مكانٍ تُترك فيه علامةٌ صغيرة. تفاصيلُ لا تُقاس بالسرعة، لكنها تُقاس بالأثر.'],
  },
];

function isoDaysAgo(days: number, hour = 10): string {
  const d = new Date(Date.now() - days * 86400_000);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

export function seedDatabase(db: DatabaseSync) {
  const existing = db.prepare('SELECT COUNT(*) AS c FROM settings').get() as { c: number };
  if (existing.c > 0) return;

  db.exec('BEGIN IMMEDIATE');
  try {
    seedAll(db);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function seedAll(db: DatabaseSync) {
  const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  const settings: Record<string, unknown> = {
    store_name: 'مكتبة الأفق',
    store_tagline: 'حيث يلتقي الكتاب بالمعرفة',
    store_description: 'مكتبةٌ أردنية تهتمّ بالكتاب الجيد، والمعرفة الرصينة، وتجربة قراءةٍ تليق بقارئ اليوم.',
    announcement: 'شحن مجاني للطلبات فوق ٣٥ د.أ داخل الأردن  •  الدفع عند الاستلام متاح',
    phone: '+962 6 461 2299',
    whatsapp: '962791234567',
    email: 'hello@alofoq-books.jo',
    address: 'شارع الملك فيصل، وسط مدينة عمّان، المملكة الأردنية الهاشمية',
    hours: 'السبت – الخميس: ٩:٠٠ صباحاً – ٩:٠٠ مساءً',
    social_instagram: 'https://instagram.com',
    social_facebook: 'https://facebook.com',
    social_x: 'https://x.com',
    hero_title: 'اكتشف كتاباً يفتح لك العالم',
    hero_subtitle: 'مجموعةٌ مختارة من الروايات والعلوم والفكر، مع محتوى أدبي يُرافقك في رحلتك مع القراءة، وتوصيلٌ إلى جميع محافظات الأردن.',
    hero_cta: 'تصفّح الكتب',
    shipping_fee_fils: 2500,
    free_shipping_threshold_fils: 35000,
    payment_cod: true,
    payment_bank: true,
    payment_gateway: false,
    bank_name: 'البنك الأهلي الأردني',
    bank_iban: 'JO00 ABBA 0000 0000 0000 0000 0000',
    seo_title: 'مكتبة الأفق | مكتبة أردنية للكتب والثقافة',
    seo_description: 'تصفّح واشترِ الكتب العربية والعالمية أونلاين في الأردن. روايات، فلسفة، تاريخ، كتب أطفال، ومقالات أدبية مع توصيل والدفع عند الاستلام.',
  };
  for (const [k, v] of Object.entries(settings)) {
    insertSetting.run(k, JSON.stringify(v));
  }

  const insertUser = db.prepare('INSERT INTO users (name, email, phone, password_hash, role, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)');
  insertUser.run('مدير المكتبة', 'admin@alofoq-books.jo', '0791234567', hashPassword('Admin@1234'), 'ADMIN', isoDaysAgo(200));
  insertUser.run('موظف الطلبات', 'staff@alofoq-books.jo', '0791234568', hashPassword('Staff@1234'), 'STAFF', isoDaysAgo(120));
  insertUser.run('سارة العتيبي', 'customer@alofoq-books.jo', '0798765432', hashPassword('Customer@1234'), 'CUSTOMER', isoDaysAgo(60));

  const insertCategory = db.prepare('INSERT INTO categories (slug, name, description, color, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    insertCategory.run(c.slug, c.name, c.description, c.color, c.icon, i);
  }

  const catIds = new Map<string, number>();
  for (const row of db.prepare('SELECT id, slug FROM categories').all() as { id: number; slug: string }[]) {
    catIds.set(row.slug, row.id);
  }

  const insertBook = db.prepare(`INSERT INTO books
    (slug, title, author, translator, publisher, isbn, pages, language, publication_date,
     short_description, description, search_text, category_id, price_fils, compare_at_fils, stock, cover_style,
     featured, bestseller, published, archived, popularity, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'العربية', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?, ?)`);

  for (const b of BOOKS) {
    const created = isoDaysAgo(b.daysAgo);
    insertBook.run(
      b.slug, b.title, b.author, b.translator ?? '', b.publisher, b.isbn, b.pages,
      `${2024 - (b.daysAgo % 4)}`, b.short, b.description,
      normalizeArabic(`${b.title} ${b.author} ${b.translator ?? ''} ${b.publisher} ${b.category}`),
      catIds.get(b.category) ?? null,
      Math.round(b.price * 1000), Math.round((b.compareAt ?? 0) * 1000), b.stock, b.coverStyle,
      b.featured ? 1 : 0, b.bestseller ? 1 : 0, b.popularity, created, created,
    );
  }

  const insertArticle = db.prepare(`INSERT INTO articles
    (slug, title, excerpt, content, cover_style, category, author, seo_title, seo_description,
     status, published_at, related_book_ids, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const a of ARTICLES) {
    const created = isoDaysAgo(a.daysAgo);
    insertArticle.run(
      a.slug, a.title, a.excerpt, a.content.join('\n\n'), a.coverStyle, a.category, a.author,
      a.title, a.excerpt, a.status, a.status === 'PUBLISHED' ? created : null,
      JSON.stringify(['zill-al-arz', 'rasail-ila-shaira-shabba', 'fann-al-hudu']), created, created,
    );
  }

  const insertCoupon = db.prepare('INSERT INTO coupons (code, discount_type, value, min_order_fils, active) VALUES (?, ?, ?, ?, 1)');
  insertCoupon.run('AFOQ10', 'PERCENT', 10, 20000);
  insertCoupon.run('READER5', 'FIXED', 5000, 30000);

  // Sample historical orders so dashboard statistics & sales chart are meaningful on first launch.
  const insertOrder = db.prepare(`INSERT INTO orders
    (order_number, user_id, customer_name, customer_phone, customer_email, city, area, address,
     payment_method, payment_status, status, subtotal_fils, discount_fils, coupon_code, shipping_fils,
     total_fils, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'COD', ?, ?, ?, ?, '', ?, ?, ?, ?)`);
  const insertItem = db.prepare(`INSERT INTO order_items
    (order_id, book_id, title_snapshot, author_snapshot, cover_snapshot, unit_price_fils, quantity, line_total_fils)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  const samples = [
    { n: 'AF-2026-1001', uid: 3, name: 'سارة العتيبي', phone: '0798765432', email: 'customer@alofoq-books.jo', city: 'عمّان', area: 'عبدون', addr: 'شارع عبدون، بناية ١٤', status: 'DELIVERED', pay: 'PAID', days: 18, items: [[1, 2], [4, 1]] },
    { n: 'AF-2026-1002', uid: null, name: 'محمد الدوسري', phone: '0788112233', email: '', city: 'الزرقاء', area: 'الرصيفة', addr: 'شارع الاستقلال', status: 'SHIPPED', pay: 'UNPAID', days: 6, items: [[2, 1], [5, 2]] },
    { n: 'AF-2026-1003', uid: null, name: 'ليلى المصري', phone: '0777009988', email: '', city: 'إربد', area: 'الجامعة', addr: 'شارع الجامعة، مقابل البوابة', status: 'PENDING', pay: 'UNPAID', days: 1, items: [[3, 1], [10, 1]] },
  ];
  for (const s of samples) {
    let subtotal = 0;
    const lines: { bookId: number; title: string; author: string; cover: string; price: number; qty: number }[] = [];
    for (const [idx, qty] of s.items) {
      const book = db.prepare('SELECT id, title, author, cover_style, price_fils FROM books WHERE id = ?').get(idx) as
        | { id: number; title: string; author: string; cover_style: string; price_fils: number }
        | undefined;
      if (!book) continue;
      subtotal += book.price_fils * qty;
      lines.push({ bookId: book.id, title: book.title, author: book.author, cover: book.cover_style, price: book.price_fils, qty });
    }
    const shipping = subtotal >= 35000 ? 0 : 2500;
    const created = isoDaysAgo(s.days, 14);
    const res = insertOrder.run(s.n, s.uid, s.name, s.phone, s.email, s.city, s.area, s.addr,
      s.pay, s.status, subtotal, 0, shipping, subtotal + shipping, created, created);
    const orderId = Number(res.lastInsertRowid);
    for (const l of lines) {
      insertItem.run(orderId, l.bookId, l.title, l.author, l.cover, l.price, l.qty, l.price * l.qty);
    }
  }
}

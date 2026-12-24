// إصدار 1.4.0: مصحف تفاعلي — تحديد كلمة/آية/صفحة قراءة/سورة بالضغط،
// ولوحة بتبويبات: المعاني، أحكام التجويد، الإعراب، التفسير، سبب النزول.
// النص القرآني من ملف نص القرآن المرخص فقط (public/assets/quran-tanzil.txt)؛
// لا نص من الذاكرة. الشروح موسومة بصياغة الموقع وبمصادر مسماة، وبدون تحريف الكلمات.
(function () {
  'use strict';
  if (!document.getElementById('mu-surah')) return;
  var h = window.RM.h;
  function $(id) { return document.getElementById(id); }
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    return null;
  }
  var SURAHS = [["الفاتحة",7],["البقرة",286],["آل عمران",200],["النساء",176],["المائدة",120],["الأنعام",165],["الأعراف",206],["الأنفال",75],["التوبة",129],["يونس",109],["هود",123],["يوسف",111],["الرعد",43],["إبراهيم",52],["الحجر",99],["النحل",128],["الإسراء",111],["الكهف",110],["مريم",98],["طه",135],["الأنبياء",112],["الحج",78],["المؤمنون",118],["النور",64],["الفرقان",77],["الشعراء",227],["النمل",93],["القصص",88],["العنكبوت",69],["الروم",60],["لقمان",34],["السجدة",30],["الأحزاب",73],["سبأ",54],["فاطر",45],["يس",83],["الصافات",182],["ص",88],["الزمر",75],["غافر",85],["فصلت",54],["الشورى",53],["الزخرف",89],["الدخان",59],["الجاثية",37],["الأحقاف",35],["محمد",38],["الفتح",29],["الحجرات",18],["ق",45],["الذاريات",60],["الطور",49],["النجم",62],["القمر",55],["الرحمن",78],["الواقعة",96],["الحديد",29],["المجادلة",22],["الحشر",24],["الممتحنة",13],["الصف",14],["الجمعة",11],["المنافقون",11],["التغابن",18],["الطلاق",12],["التحريم",12],["الملك",30],["القلم",52],["الحاقة",52],["المعارج",44],["نوح",28],["الجن",28],["المزمل",20],["المدثر",56],["القيامة",40],["الإنسان",31],["المرسلات",50],["النبأ",40],["النازعات",46],["عبس",42],["التكوير",29],["الانفطار",19],["المطففين",36],["الانشقاق",25],["البروج",22],["الطارق",17],["الأعلى",19],["الغاشية",26],["الفجر",30],["البلد",20],["الشمس",15],["الليل",21],["الضحى",11],["الشرح",8],["التين",8],["العلق",19],["القدر",5],["البينة",8],["الزلزلة",8],["العاديات",11],["القارعة",11],["التكاثر",8],["العصر",3],["الهمزة",9],["الفيل",5],["قريش",4],["الماعون",7],["الكوثر",3],["الكافرون",6],["النصر",3],["المسد",5],["الإخلاص",4],["الفلق",5],["الناس",6]];

  // بيانات الموقع الموثقة الموجودة أصلاً (غريب القرآن في site080.js) — مختارة لا كاملة
  var GHARIB = [
    ['الفاتحة','العالمين','جمع عالَم، وهم الخلق كلهم من الإنس والجن والملائكة وغيرهم'],
    ['الفاتحة','يوم الدين','يوم الجزاء والحساب'],['البقرة','ريب','شك وتهمة'],
    ['البقرة','الصلاة الوسطى','صلاة العصر عند جمهور أهل العلم'],
    ['آل عمران','المحكم والمتشابه','المحكم واضح المعنى، والمتشابه يحتمل وجوهاً ويُرد إلى المحكم'],
    ['النساء','كلالة','من مات وليس له والد ولا ولد'],
    ['المائدة','الموقوذة','التي ماتت بضرب أو خنق دون ذكاة شرعية'],
    ['الأنعام','الأنعام','الإبل والبقر والغنم'],
    ['الكهف','الرقيم','اللوح أو الكتاب الذي كتبت فيه أسماء أصحاب الكهف'],
    ['مريم','بغياً','زانية، نفياً عن مريم عليها السلام'],['طه','اليم','البحر أو النهر العظيم'],
    ['النور','مشكاة','الكوة في الجدار يوضع فيها المصباح'],
    ['الفرقان','الفرقان','ما فرّق الله به بين الحق والباطل، وهو القرآن'],
    ['يس','العرجون القديم','عود عذق النخلة اليابس المنحني'],
    ['الصافات','الزقوم','شجرة في النار طعام أهلها'],
    ['الرحمن','المرجان','صغار اللؤلؤ أو خرز أحمر يخرج من البحر'],
    ['الملك','تفاوت','اختلاف وعدم تناسب'],
    ['القلم','نون','حرف مقطع، وقيل الحوت، والله أعلم بمراده'],
    ['المدثر','سقر','اسم من أسماء جهنم'],['القيامة','بنان','أطراف الأصابع'],
    ['الإنسان','أمشاج','أخلاط مختلطة، وهي النطفة المختلطة'],
    ['النازعات','الطامة الكبرى','القيامة التي تطم على كل شيء'],
    ['عبس','قضباً','علفاً رطباً تأكله الدواب'],
    ['التكوير','عسعس','أقبل بظلامه أو أدبر، من الأضداد بحسب السياق'],
    ['الفجر','إرم ذات العماد','قبيلة عاد وبناؤهم العظيم'],
    ['البلد','النجدين','طريقا الخير والشر'],['الضحى','سجى','سكن واشتد ظلامه'],
    ['الشرح','وزرك','حملك الثقيل'],
    ['القدر','ليلة القدر','ليلة الشرف والفضل التي أنزل فيها القرآن'],
    ['القارعة','العهن المنفوش','الصوف المصبوغ المندوف المتفرق'],
    ['العصر','العصر','الدهر أو وقت العصر، أقسم الله به'],
    ['الهمزة','الحطمة','النار التي تحطم ما يُلقى فيها'],['الفيل','أبابيل','جماعات متتابعة'],
    ['قريش','إيلاف','اعتياد وأمن في رحلتي الشتاء والصيف'],
    ['الماعون','الماعون','ما يتعاونه الناس من متاع البيت ونحوه'],
    ['الكوثر','الكوثر','الخير الكثير، ونهر في الجنة أعطيه النبي ﷺ'],
    ['الإخلاص','الصمد','السيد الذي يُقصد في الحوائج، الكامل في صفاته'],
    ['الفلق','غاسق إذا وقب','الليل إذا اشتد ظلامه ودخل'],
    ['الناس','الوسواس الخناس','الشيطان الذي يوسوس ويتأخر عند ذكر الله']
  ];
  // إعراب الموقع الموجود (site090.js): [سورة، آية، شرح، مصدر]
  var IRAB = [
    [1,2,'الحمد: مبتدأ مرفوع، لله: جار ومجرور خبر، والجملة خبرية بمعنى الإنشاء مدحاً.','التبيان للعكبري'],
    [1,5,'إياك: ضمير منفصل في محل نصب مفعول به مقدم للحصر، نعبد: فعل مضارع وفاعله مستتر تقديره نحن.','إعراب القرآن للنحاس'],
    [112,1,'قل: فعل أمر، هو: ضمير الشأن مبتدأ، الله: مبتدأ ثان، أحد: خبره، والجملة خبر هو.','التبيان للعكبري'],
    [94,6,'إن: حرف توكيد ونصب، مع العسر: ظرف متعلق بخبر مقدم، يسراً: اسم إن مؤخر منصوب.','إعراب القرآن وبيانه لمحيي الدين درويش']
  ];
  // أسباب النزول الموجودة (site080.js): [سورة، من آية، إلى آية، شرح، مصدر]
  var ASBAB = [
    [111,1,5,'لما جمع النبي ﷺ قريشاً على الصفا يدعوهم، قال أبو لهب: تباً لك ألهذا جمعتنا؟ فنزلت السورة.','متفق عليه من حديث ابن عباس'],
    [5,6,6,'ضاع عقد عائشة رضي الله عنها في سفر ولم يكن معهم ماء، فنزلت رخصة التيمم.','متفق عليه'],
    [93,1,11,'فتر الوحي عن النبي ﷺ أياماً فقال المشركون: ودّعه ربه وقلاه، فنزلت السورة.','متفق عليه من حديث جندب'],
    [2,144,144,'كان المسلمون يصلون إلى بيت المقدس، فأمر الله نبيه ﷺ باستقبال الكعبة في صلاة الظهر أو العصر على خلاف في الروايات.','متفق عليه'],
    [108,1,3,'نزلت رداً على من عيّر النبي ﷺ بموته ابنه وقال إنه أبتر، فبشره الله بالكوثر.','رواه مسلم في سبب نزولها، وقول جمهور المفسرين'],
    [24,6,9,'نزلت في هلال بن أمية لما قذف امرأته عند النبي ﷺ.','متفق عليه'],
    [80,1,42,'عاتب الله نبيه ﷺ لانشغاله بدعوة صناديد قريش عن ابن أم مكتوم الأعمى الذي جاء يطلب الهدى.','رواه الترمذي وقال: حسن، واشتهر عند المفسرين']
  ];

  // توسعة 2026-12-23: معانٍ وإعراب وأسباب نزول إضافية، ملخصات بصياغة الموقع بمصادر مسماة
  GHARIB.push(
    ['البقرة','القيوم','القائم على كل شيء بالحفظ والتدبير، لا تأخذه سنة ولا نوم'],
    ['البقرة','الكرسي','موضع القدمين، وقيل علم الله وملكه، والله أعلم'],
    ['آل عمران','الربانيون','العلماء العاملون المعلّمون'],
    ['النساء','قوامون','قائمون على شؤون النساء بالرعاية والإنفاق'],
    ['المائدة','الوسيلة','ما يُتقرّب به إلى الله من الطاعات'],
    ['الأنعام','الحرث','الزرع'],
    ['الأعراف','الملأ','أشراف القوم وسادتهم'],
    ['الأنفال','الأنفال','الغنائم'],
    ['التوبة','السقاية','سقي الحجاج الماء'],
    ['يونس','الظلمات','ظلمات الشرك والجهل، أو ظلمة الليل والبحر'],
    ['هود','الركن الشديد','العشيرة والقوة التي يُلجأ إليها'],
    ['يوسف','الجب','البئر'],
    ['الرعد','الرعد','صوت يُسمع من السحاب يسبّح بحمد الله'],
    ['إبراهيم','الأفئدة','القلوب'],
    ['الحجر','الحجر','ديار ثمود بين الحجاز والشام'],
    ['النحل','الكلّ','الثقيل الذي لا يقدر على شيء'],
    ['الإسراء','البرزخ','الحاجز بين شيئين، وما بين الموت والبعث'],
    ['الكهف','الوسيد','فناء الكهف وبابه'],
    ['طه','أوزاراً','أثقالاً وذنوباً'],
    ['الأنبياء','الرتق','الملتصق المضموم، ففتقه الله'],
    ['الحج','المخبتين','الخاشعين المتواضعين لله'],
    ['النور','الزجاجة','القنديل الصافي'],
    ['الفرقان','الهباء المنثور','الغبار الدقيق المتفرق الذي لا يُمسك'],
    ['الشعراء','الغاوون','الضالون عن الحق'],
    ['القصص','القصص','تتبع الأثر والأخبار'],
    ['العنكبوت','البيت','بيت العنكبوت أضعف البيوت'],
    ['الروم','أدنى الأرض','أقرب الأرض إلى فارس، وقيل الشام'],
    ['لقمان','الخردل','أصغر الحبوب مثلاً في الصغر'],
    ['الأحزاب','الخندق','الحفر حول المدينة يوم الأحزاب'],
    ['سبأ','سيل العرم','السيل الشديد الذي خرّب سد مأرب'],
    ['يس','الأجداث','القبور'],
    ['ص','الأواب','الرجّاع إلى الله بالتوبة والطاعة'],
    ['الزمر','الغرف','منازل الجنة العالية'],
    ['غافر','التلاق','يوم يلتقي أهل السماء والأرض والظالم والمظلوم'],
    ['الشورى','الشورى','التشاور في الأمور'],
    ['الزخرف','الزخرف','الزينة والذهب'],
    ['الدخان','الدخان','علامة من علامات الساعة، وقيل الجدب'],
    ['الجاثية','الجاثية','الباركة على ركبها من الهول'],
    ['محمد','أوزارها','أثقال الحرب وسلاحها حتى تضع الحرب أوزارها'],
    ['الفتح','السكينة','الطمأنينة التي ينزلها الله على القلوب'],
    ['الحجرات','الحجرات','بيوت النبي ﷺ'],
    ['ق','الوريد','عرق في العنق متصل بالقلب'],
    ['الذاريات','الذاريات','الرياح التي تذرو التراب'],
    ['الطور','المسجور','الموقد الممتلئ ناراً، وهو البحر يوم القيامة'],
    ['النجم','قاب قوسين','قدر قوسين في القرب'],
    ['القمر','المستقر','المنتهى الذي يستقر عنده الأمر'],
    ['الرحمن','الميزان','العدل الذي قامت به السماوات والأرض'],
    ['الواقعة','السابقون','السابقون إلى الإيمان والطاعة، المقربون'],
    ['الحديد','الحديد','فيه بأس شديد ومنافع للناس'],
    ['المجادلة','المجادلة','المراجعة في الكلام، وهي خولة بنت ثعلبة'],
    ['الحشر','الفيء','ما أفاءه الله على رسوله من أموال الكفار بلا قتال'],
    ['الممتحنة','الممتحنة','المختبرة لإيمان المهاجرات'],
    ['الصف','البنيان المرصوص','المتلاصق المحكم كأنه بناء واحد'],
    ['الجمعة','الانفضاض','التفرق عن الخطبة إلى التجارة'],
    ['المنافقون','الخشب المسندة','أجسام بلا عقول نافعة كالخشب المسند إلى الجدار'],
    ['التغابن','التغابن','يوم يغبن فيه أهل الجنة أهل النار'],
    ['الطلاق','أولات الأحمال','الحوامل، أجلهن وضع الحمل'],
    ['التحريم','القانتات','المطيعات لله'],
    ['الملك','تبارك','تعاظم وكثر خيره'],
    ['الحاقة','الحاقة','القيامة الواقعة حقاً'],
    ['المعارج','المعارج','المصاعد التي تعرج فيها الملائكة'],
    ['نوح','الودّ','صنم كان لقوم نوح، والمحبة'],
    ['الجن','الجدّ','العظمة والجلال'],
    ['المزمل','المزمل','المتغطي بثيابه، وهو النبي ﷺ'],
    ['المدثر','المدثر','المتدثر بثيابه، وهو النبي ﷺ'],
    ['القيامة','اللوامة','النفس التي تلوم صاحبها على التقصير'],
    ['الإنسان','الدهر','الزمان الطويل'],
    ['المرسلات','المرسلات عرفاً','الرياح المرسلة متتابعة، وقيل الملائكة'],
    ['النبأ','النبأ العظيم','الخبر العظيم وهو البعث والقيامة'],
    ['عبس','الصاخة','صيحة القيامة التي تصخ الآذان'],
    ['التكوير','الخنّس','النجوم التي تخنس وتختفي نهاراً'],
    ['الانفطار','انفطرت','انشقت السماء'],
    ['المطففين','المطففين','المنقصين المكيال والميزان'],
    ['الانشقاق','انشقت','تصدعت السماء يوم القيامة'],
    ['البروج','البروج','منازل الشمس والقمر في السماء'],
    ['الطارق','الطارق','النجم الذي يطرق ليلاً'],
    ['الأعلى','الأعلى','المتعالي عن كل نقص'],
    ['الغاشية','الغاشية','القيامة التي تغشى الناس بأهوالها'],
    ['الفجر','الشفع والوتر','الزوج والفرد، وقيل صلاة الفجر والمغرب'],
    ['البلد','العقبة','الطريق الصعب، وهو اقتحام مشقة الطاعة'],
    ['الشمس','ضحاها','ضوء الشمس وارتفاعها'],
    ['الليل','يغشى','يغطي بظلامه'],
    ['الضحى','الضحى','أول النهار وارتفاع الشمس'],
    ['الشرح','الشرح','توسيع الصدر بالإيمان والحكمة'],
    ['التين','التين والزيتون','قسَم بثمرتين مباركتين، وقيل بمواضعهما'],
    ['العلق','العلق','الدم الجامد الذي خُلق منه الإنسان'],
    ['البينة','البينة','الحجة الواضحة، وهو النبي ﷺ والقرآن'],
    ['الزلزلة','زلزالها','تحريك الأرض الشديد يوم القيامة'],
    ['العاديات','العاديات ضبحاً','الخيل تعدو فيسمع صوت أنفاسها'],
    ['التكاثر','التكاثر','التفاخر بكثرة المال والأولاد'],
    ['العصر','خسر','هلاك ونقصان'],
    ['الهمزة','الهمزة اللمزة','العيّاب الطعّان في الناس'],
    ['الفيل','أصحاب الفيل','أبرهة وجيشه الذين قصدوا هدم الكعبة'],
    ['قريش','الشتاء والصيف','رحلتا قريش للتجارة: الشام صيفاً واليمن شتاءً'],
    ['الماعون','يراؤون','يعملون ليراهم الناس'],
    ['الكوثر','انحر','اذبح نسكك لله وحده'],
    ['الكافرون','دينكم ولي دين','لكم دينكم الباطل ولي ديني الحق، براءة من الشرك'],
    ['النصر','أفواجاً','جماعات كثيرة تدخل في الإسلام'],
    ['المسد','المسد','الحبل المفتول من ليف'],
    ['الإخلاص','أحد','الواحد المتفرد بالألوهية والكمال'],
    ['الفلق','الفلق','الصبح، وكل ما فلق الله من الخلق'],
    ['الناس','الخناس','المتأخر المختفي عند ذكر الله']
  );
  IRAB.push(
    [1,1,'بسم: جار ومجرور متعلقان بمحذوف تقديره أبدأ، الله: مضاف إليه، الرحمن الرحيم: نعتان.','التبيان للعكبري'],
    [1,6,'اهدنا: فعل أمر بمعنى الدعاء، نا: مفعول به أول، الصراط: مفعول به ثان، المستقيم: نعت.','إعراب القرآن للنحاس'],
    [1,7,'صراط الذين: بدل من الصراط، أنعمت: فعل وفاعل، عليهم: جار ومجرور متعلقان بأنعمت.','التبيان للعكبري'],
    [112,2,'الله: مبتدأ، الصمد: خبر مرفوع.','إعراب القرآن وبيانه لدرويش'],
    [112,3,'لم: حرف نفي وجزم، يلد ولم يولد: فعلان مجزومان معطوفان.','التبيان للعكبري'],
    [113,1,'قل: فعل أمر، أعوذ: فعل مضارع وفاعله مستتر، برب الفلق: جار ومجرور متعلقان بأعوذ.','إعراب القرآن للنحاس'],
    [114,1,'قل أعوذ برب الناس: كإعراب الفلق، الناس: مضاف إليه مجرور.','إعراب القرآن للنحاس'],
    [108,1,'إنا: إن واسمها، أعطيناك: فعل وفاعل ومفعول أول، الكوثر: مفعول ثان، والجملة خبر إن.','التبيان للعكبري'],
    [110,1,'إذا: ظرف لما يستقبل، جاء: فعل ماض، نصر الله: فاعل ومضاف إليه، والفتح: معطوف.','إعراب القرآن وبيانه لدرويش'],
    [103,2,'إن الإنسان: إن واسمها، لفي خسر: اللام المزحلقة، في خسر: جار ومجرور خبر إن.','التبيان للعكبري'],
    [97,1,'إنا أنزلناه: إن واسمها وجملة أنزلناه خبرها، في ليلة القدر: جار ومجرور متعلقان بأنزلناه.','إعراب القرآن للنحاس'],
    [2,255,'الله لا إله إلا هو: مبتدأ وجملة خبرية، الحي القيوم: خبران أو نعتان، لا تأخذه سنة: جملة حالية.','التبيان للعكبري، ملخصاً']
  );
  ASBAB.push(
    [58,1,4,'جاءت خولة بنت ثعلبة تشكو زوجها أوس بن الصامت الذي ظاهر منها، فسمع الله قولها ونزلت آيات الظهار وكفارته.','رواه أبو داود والترمذي، وأصله في الصحيح'],
    [49,6,6,'نزلت في الوليد بن عقبة لما بعثه النبي ﷺ إلى بني المصطلق فتوهم أنهم منعوه الصدقة، فأمر الله بالتثبت من خبر الفاسق.','رواه أحمد وابن جرير، واشتهر عند المفسرين'],
    [33,37,37,'نزلت في زيد بن حارثة وزينب بنت جحش رضي الله عنهما، إبطالاً لعادة التبني وأحكامها.','في الصحيحين من حديث أنس في قصة زينب'],
    [17,85,85,'سأل اليهود النبي ﷺ عن الروح، فأنزل الله أن الروح من أمر ربه وما أوتي الناس من العلم إلا قليلاً.','متفق عليه من حديث ابن مسعود'],
    [8,1,1,'اختلف المسلمون يوم بدر في الغنائم والأنفال، فنزلت السورة تبين أن الأنفال لله والرسول يقسمها بالعدل.','رواه مسلم من حديث سعد بن أبي وقاص'],
    [2,115,115,'نزلت فيمن صلى على راحلته في السفر حيث توجهت به، وقيل في تحويل القبلة، والآية عامة في سعة ملك الله.','رواه مسلم في صلاة النافلة على الراحلة'],
    [66,1,5,'عاتب الله نبيه ﷺ في تحريمه على نفسه ما أحل الله له ابتغاء مرضاة أزواجه، وبيّن كفارة اليمين.','متفق عليه في أصل القصة'],
    [94,1,8,'نزلت تثبيتاً للنبي ﷺ وشرحاً لصدره بعد ما لقي من الأذى، ووعداً بأن مع العسر يسراً.','ذكرها المفسرون في سياق السورة، ولا سبب خاص ثابت بسند صحيح'],
    [105,1,5,'نزلت في أبرهة الحبشي وجيش الفيل الذين قصدوا هدم الكعبة فأهلكهم الله بالطير الأبابيل.','مشهور عند المفسرين وأهل السير'],
    [106,1,4,'نزلت تذكيراً لقريش بنعمة الإيلاف والأمن في رحلتي الشتاء والصيف، وأمراً بعبادة رب البيت.','ذكرها المفسرون في سياق السورة'],
    [109,1,6,'عرض مشركو قريش على النبي ﷺ أن يعبد آلهتهم سنة ويعبدوا إلهه سنة، فنزلت البراءة من الشرك.','رواه الطبراني وغيره، واشتهر عند المفسرين'],
    [110,1,3,'نزلت بعد فتح مكة ودخول الناس في دين الله أفواجاً، وهي من آخر ما نزل، وفيها نعي النبي ﷺ.','رواه البخاري من حديث ابن عباس'],
    [112,1,4,'سأل المشركون النبي ﷺ: انسب لنا ربك، فنزلت سورة الإخلاص معرفة بالله الواحد الصمد.','رواه الترمذي وأحمد'],
    [113,1,5,'نزلت المعوذتان تعويذاً للنبي ﷺ وأمته من شر ما خلق ومن السحر والحسد.','رواه مسلم في فضل المعوذتين'],
    [114,1,6,'نزلت مع الفلق، وفيها الاستعاذة برب الناس وملكهم وإلههم من وسوسة الشيطان.','رواه مسلم في فضل المعوذتين']
  );

  function norm(s) {
    return String(s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
  }

  // كشف تجويدي إرشادي من علامات النص المحدد نفسه (لا اختراع): قواعد مشهورة بمصادرها
  function tajweedFind(text) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var found = [], seen = {};
    function add(rule, word, desc, src) {
      var k = rule + '|' + norm(word);
      if (seen[k] || found.length >= 12) return; seen[k] = 1;
      found.push([rule, word, desc, src]);
    }
    var flat = words.join(' ');
    words.forEach(function (w, i) {
      var next = words[i + 1] || '';
      var nNext = norm(next).charAt(0);
      if (/[ًٌٍ]/.test(w) || /نْ$/.test(w.replace(/[ۖۗۘۙۚۛۜ]/g, ''))) {
        if ('ءهعحغخ'.indexOf(nNext) !== -1) add('إظهار حلقي', w + ' ' + next, 'تُنطق النون الساكنة أو التنوين واضحة عند حروف الحلق الستة.', 'تحفة الأطفال للجمزوري');
        else if ('يرملون'.indexOf(nNext) !== -1) add('إدغام', w + ' ' + next, 'تُدغم النون في حروف يرملون، بغنة في ينمو وبلا غنة في اللام والراء.', 'تحفة الأطفال');
        else if (nNext === 'ب') add('إقلاب', w + ' ' + next, 'تُقلب النون ميماً مخفاة عند الباء مع الغنة.', 'تحفة الأطفال');
        else if (nNext) add('إخفاء', w + ' ' + next, 'تُخفى النون عند بقية الحروف مع غنة مقدارها حركتان.', 'تحفة الأطفال');
      }
      if (/[نم]ّ/.test(w)) add('غنة مشددة', w, 'النون والميم المشددتان فيهما غنة مقدارها حركتان.', 'المقدمة الجزرية لابن الجزري');
      if (/[قطبجد]ْ/.test(w)) add('قلقلة', w, 'حروف قطب جد إذا سكنت قلقلت: اضطرب صوتها عند النطق بها ساكنة.', 'تحفة الأطفال');
      if (/[َ][اٰ]|[ُ]وْ|[ِ]يْ/.test(w)) add('مد طبيعي', w, 'حرف المد يطال مقدار حركتين ما لم يأت بعده همز أو سكون.', 'المقدمة الجزرية');
      if (/[اٰوي][ًٌٍ]?[ءأإآ]/.test(w)) add('مد متصل', w, 'همزة بعد حرف المد في كلمة واحدة: يمد أربع أو خمس حركات في رواية حفص.', 'الجزرية، ورواية حفص عن عاصم');
    });
    if (flat) add('وقف على رأس الآية', 'نهاية الآية المحددة', 'الوقف على رأس الآية سنة، ولا يُوقف على كلمة يتغير بها المعنى.', 'كتب الوقف والابتداء، وسنة النبي ﷺ في التلاوة');
    return found;
  }

  var sel = $('mu-surah'), mark = store('rm_mushaf_mark') || { surah: 1, ayah: 1 };
  var fontScale = store('rm_mushaf_font') || 1;
  var bySurah = null, curSurah = mark.surah || 1, curPage = 0, pages = [];
  var savedPage = store('rm_mushaf_page');
  if (savedPage && savedPage.surah >= 1 && savedPage.surah <= 114) curSurah = savedPage.surah;
  var selection = null, activeTab = 'meanings', pendingAyah = null, visibleAyah = 1;
  // رواية ورش وتلوين التجويد (2026-12-23): ورش بنص وخط مجمع الملك فهد دون تغيير حرف،
  // وترقيم آياتها يختلف عن حفص فلا تُربط بها تبويبات حفص؛ التلوين لحفص فقط.
  var riwaya = 'hafs', hafsBySurah = null, warshBySurah = null, warshCounts = null;
  var tajweedColor = false, tajweedLoading = null;
  var TJ_CLASS = { ghunnah: 'mu-tj-ghunnah', ikhfa: 'mu-tj-ikhfa', ikhfa_shafawi: 'mu-tj-ikhfa',
    idghaam_ghunnah: 'mu-tj-idghaam', idghaam_no_ghunnah: 'mu-tj-idghaam', idghaam_shafawi: 'mu-tj-idghaam',
    idghaam_mutajanisayn: 'mu-tj-idghaam', idghaam_mutaqaribayn: 'mu-tj-idghaam', iqlab: 'mu-tj-iqlab',
    qalqalah: 'mu-tj-qalqalah', madd_2: 'mu-tj-madd', madd_246: 'mu-tj-madd', madd_muttasil: 'mu-tj-madd',
    madd_munfasil: 'mu-tj-madd', madd_6: 'mu-tj-madd6', hamzat_wasl: 'mu-tj-silent',
    lam_shamsiyyah: 'mu-tj-silent', silent: 'mu-tj-silent' };

  // صور مصحف المدينة 604 (وضع «القرآن مطبوع»): مرسومة بخطوط KFGQPC V4 من
  // مجمع الملك فهد لطباعة المصحف الشريف عبر مكتبة القرآن العالمية QUL، ورسم
  // الصور وتوزيعها بمشروع SakinaDevGroup/mushaf-madani-cdn. ليست ملفات ألواح
  // المجمع الرسمية نفسها (نسخته الرقمية متجهات AI كبيرة، وشروطها في
  // qurancomplex.gov.sa/mushaf-printing). بدايات الصفحات من بيانات مشروع التنزيل
  // الوصفية CC BY. تُجلب الصفحة عند قراءتها فقط وتُخزن بعد زيارتها، بلا إعلانات.
  var PAGE_STARTS = ('1:1,2:1,2:6,2:17,2:25,2:30,2:38,2:49,2:58,2:62,2:70,2:77,2:84,2:89,2:94,2:102,2:106,2:113,2:120,2:127,2:135,2:142,2:146,2:154,2:164,2:170,2:177,2:182,2:187,2:191,2:197,2:203,2:211,2:216,2:220,2:225,2:231,2:234,2:238,2:246,2:249,2:253,2:257,2:260,2:265,2:270,2:275,2:282,2:283,3:1,3:10,3:16,3:23,3:30,3:38,3:46,3:53,3:62,3:71,3:78,3:84,3:92,3:101,3:109,3:116,3:122,3:133,3:141,3:149,3:154,3:158,3:166,3:174,3:181,3:187,3:195,4:1,4:7,4:12,4:15,4:20,4:24,4:27,4:34,4:38,4:45,4:52,4:60,4:66,4:75,4:80,4:87,4:92,4:95,4:102,4:106,4:114,4:122,4:128,4:135,4:141,4:148,4:155,4:163,4:171,4:176,5:3,5:6,5:10,5:14,5:18,5:24,5:32,5:37,5:42,5:46,5:51,5:58,5:65,5:71,5:77,5:83,5:90,5:96,5:104,5:109,5:114,6:1,6:9,6:19,6:28,6:36,6:45,6:53,6:60,6:69,6:74,6:82,6:91,6:95,6:102,6:111,6:119,6:125,6:132,6:138,6:143,6:147,6:152,6:158,7:1,7:12,7:23,7:31,7:38,7:44,7:52,7:58,7:68,7:74,7:82,7:88,7:96,7:105,7:121,7:131,7:138,7:144,7:150,7:156,7:160,7:164,7:171,7:179,7:188,7:196,8:1,8:9,8:17,8:26,8:34,8:41,8:46,8:53,8:62,8:70,9:1,9:7,9:14,9:21,9:27,9:32,9:37,9:41,9:48,9:55,9:62,9:69,9:73,9:80,9:87,9:94,9:100,9:107,9:112,9:118,9:123,10:1,10:7,10:15,10:21,10:26,10:34,10:43,10:54,10:62,10:71,10:79,10:89,10:98,10:107,11:6,11:13,11:20,11:29,11:38,11:46,11:54,11:63,11:72,11:82,11:89,11:98,11:109,11:118,12:5,12:15,12:23,12:31,12:38,12:44,12:53,12:64,12:70,12:79,12:87,12:96,12:104,13:1,13:6,13:14,13:19,13:29,13:35,13:43,14:6,14:11,14:19,14:25,14:34,14:43,15:1,15:16,15:32,15:52,15:71,15:91,16:7,16:15,16:27,16:35,16:43,16:55,16:65,16:73,16:80,16:88,16:94,16:103,16:111,16:119,17:1,17:8,17:18,17:28,17:39,17:50,17:59,17:67,17:76,17:87,17:97,17:105,18:5,18:16,18:21,18:28,18:35,18:46,18:54,18:62,18:75,18:84,18:98,19:1,19:12,19:26,19:39,19:52,19:65,19:77,19:96,20:13,20:38,20:52,20:65,20:77,20:88,20:99,20:114,20:126,21:1,21:11,21:25,21:36,21:45,21:58,21:73,21:82,21:91,21:102,22:1,22:6,22:16,22:24,22:31,22:39,22:47,22:56,22:65,22:73,23:1,23:18,23:28,23:43,23:60,23:75,23:90,23:105,24:1,24:11,24:21,24:28,24:32,24:37,24:44,24:54,24:59,24:62,25:3,25:12,25:21,25:33,25:44,25:56,25:68,26:1,26:20,26:40,26:61,26:84,26:112,26:137,26:160,26:184,26:207,27:1,27:14,27:23,27:36,27:45,27:56,27:64,27:77,27:89,28:6,28:14,28:22,28:29,28:36,28:44,28:51,28:60,28:71,28:78,28:85,29:7,29:15,29:24,29:31,29:39,29:46,29:53,29:64,30:6,30:16,30:25,30:33,30:42,30:51,31:1,31:12,31:20,31:29,32:1,32:12,32:21,33:1,33:7,33:16,33:23,33:31,33:36,33:44,33:51,33:55,33:63,34:1,34:8,34:15,34:23,34:32,34:40,34:49,35:4,35:12,35:19,35:31,35:39,35:45,36:13,36:28,36:41,36:55,36:71,37:1,37:25,37:52,37:77,37:103,37:127,37:154,38:1,38:17,38:27,38:43,38:62,38:84,39:6,39:11,39:22,39:32,39:41,39:48,39:57,39:68,39:75,40:8,40:17,40:26,40:34,40:41,40:50,40:59,40:67,40:78,41:1,41:12,41:21,41:30,41:39,41:47,42:1,42:11,42:16,42:23,42:32,42:45,42:52,43:11,43:23,43:34,43:48,43:61,43:74,44:1,44:19,44:40,45:1,45:14,45:23,45:33,46:6,46:15,46:21,46:29,47:1,47:12,47:20,47:30,48:1,48:10,48:16,48:24,48:29,49:5,49:12,50:1,50:16,50:36,51:7,51:31,51:52,52:15,52:32,53:1,53:27,53:45,54:7,54:28,54:50,55:17,55:41,55:68,56:17,56:51,56:77,57:4,57:12,57:19,57:25,58:1,58:7,58:12,58:22,59:4,59:10,59:17,60:1,60:6,60:12,61:6,62:1,62:9,63:5,64:1,64:10,65:1,65:6,66:1,66:8,67:1,67:13,67:27,68:16,68:43,69:9,69:35,70:11,70:40,71:11,72:1,72:14,73:1,73:20,74:18,74:48,75:20,76:6,76:26,77:20,78:1,78:31,79:16,80:1,81:1,82:1,83:7,83:35,85:1,86:1,87:16,89:1,89:24,91:1,92:15,95:1,97:1,98:8,100:10,103:1,106:1,109:1,112:1').split(',').map(function (x) {
    var p = x.split(':'); return [Number(p[0]), Number(p[1])];
  });
  var printParams = new URLSearchParams(location.search);
  var printMode = printParams.get('mode') === 'print' ||
    (!printParams.get('mode') && (function () { try { return localStorage.getItem('mu-mode') === 'print'; } catch (e) { return false; } })());
  var printTheme = store('rm_mushaf_page_theme') === 'dark' ? 'dark' : 'light';
  var printFit = true; // 1.5.64 بطلب وليد: الصفحة ثابتة كاملة لا تتحرك، فلا وضع تكبير يمرّرها
  var printModeReady = false;
  function clampPrintPage(page) {
    page = Math.round(Number(page) || 1);
    return Math.max(1, Math.min(604, page));
  }
  function printPageStart(page) { return PAGE_STARTS[clampPrintPage(page) - 1]; }
  function printPageEnd(page) {
    page = clampPrintPage(page);
    if (page >= 604) return [114, SURAHS[113][1]];
    var next = PAGE_STARTS[page];
    if (next[1] > 1) return [next[0], next[1] - 1];
    return [next[0] - 1, SURAHS[next[0] - 2][1]];
  }
  function pageForAyah(surah, ayah) {
    surah = Math.max(1, Math.min(114, Number(surah) || 1));
    ayah = Math.max(1, Number(ayah) || 1);
    var found = 1;
    PAGE_STARTS.forEach(function (st, i) {
      if (surah > st[0] || (surah === st[0] && ayah >= st[1])) found = i + 1;
    });
    return found;
  }
  function printPageUrls(page) {
    var file = printTheme + '/p' + clampPrintPage(page) + '.png';
    // الموقع نفسه أولاً: الخادم يجلب الصورة من المرايا ويخزنها، فلا ينتظر
    // الهاتف نطاقات خارجية بطيئة أو محجوبة (صفحة 332 بقيت فارغة عند وليد).
    // والمرايا الخارجية احتياط إن تعذر خادم الموقع نفسه.
    return [
      '/mushaf-pages/' + file,
      'https://cdn.jsdelivr.net/gh/SakinaDevGroup/mushaf-madani-cdn@main/' + file,
      'https://fastly.jsdelivr.net/gh/SakinaDevGroup/mushaf-madani-cdn@main/' + file,
      'https://gcore.jsdelivr.net/gh/SakinaDevGroup/mushaf-madani-cdn@main/' + file,
      'https://raw.githubusercontent.com/SakinaDevGroup/mushaf-madani-cdn/main/' + file,
      'https://raw.githack.com/SakinaDevGroup/mushaf-madani-cdn/main/' + file
    ];
  }
  var printLoadTimer = null, printRetryTimer = null, printLoadToken = 0;
  function clearPrintTimers() {
    if (printLoadTimer) clearTimeout(printLoadTimer);
    if (printRetryTimer) clearTimeout(printRetryTimer);
    printLoadTimer = printRetryTimer = null;
  }
  function printStatusButtons(status) {
    var retry = h('button', { class: 'btn sm gold', type: 'button', text: 'حاول مجدداً الآن' });
    retry.addEventListener('click', function () { startPrintLoad(0); });
    var digital = h('button', { class: 'btn sm ghost mu-print-digital', type: 'button', text: 'اقرأ النص الآلي بدلاً من الصورة' });
    digital.addEventListener('click', function () { setMushafMode('auto'); });
    status.appendChild(retry); status.appendChild(digital);
  }
  function startPrintLoad(cycle) {
    var viewer = $('mu-print-view'), img = $('mu-print-img'), status = $('mu-print-status');
    if (!viewer || !img || !printMode) return;
    clearPrintTimers();
    var token = ++printLoadToken;
    var page = printPage, theme = printTheme, urls = printPageUrls(page);
    img.dataset.page = String(page); img.dataset.theme = theme; img.dataset.loaded = '';
    viewer.classList.add('mu-print-loading'); viewer.classList.remove('mu-print-loaded', 'mu-print-error');
    if (status) {
      // بديل النص الآلي ظاهر فوراً أثناء التحميل، فلا تبقى الصفحة فارغة بلا قراءة.
      status.textContent = 'جارٍ تحميل صفحة المصحف ' + page + '… ';
      var digitalNow = h('button', { class: 'btn sm ghost mu-print-digital', type: 'button', text: 'اقرأ النص الآلي الآن' });
      digitalNow.addEventListener('click', function () { setMushafMode('auto'); });
      status.appendChild(digitalNow);
    }
    // اتصال بطيء: تنبيه صريح بعد 8 ثوانٍ مع بقاء التحميل والبديلين، لا انتظار صامت.
    printRetryTimer = setTimeout(function () {
      if (token !== printLoadToken || !printMode || page !== printPage || theme !== printTheme) return;
      if (!viewer.classList.contains('mu-print-loading') || !status) return;
      status.textContent = 'الاتصال بطيء؛ ما زالت صفحة المصحف ' + page + ' تُحمَّل من الموقع. ';
      printStatusButtons(status);
    }, 8000);
    function failSource(i) {
      if (token !== printLoadToken || !printMode || page !== printPage || theme !== printTheme) return;
      if (printLoadTimer) clearTimeout(printLoadTimer);
      if (i + 1 < urls.length) { loadSource(i + 1); return; }
      viewer.classList.remove('mu-print-loading'); viewer.classList.add('mu-print-error');
      var delays = [2000, 5000, 12000, 30000];
      if (status) {
        status.textContent = cycle < delays.length
          ? 'تعذر تحميل صورة الصفحة ' + page + ' الآن؛ ستُعاد المحاولة تلقائياً بعد ' + Math.round(delays[cycle] / 1000) + ' ثوانٍ. '
          : 'تعذر تحميل صورة الصفحة ' + page + ' الآن؛ تحقق من الاتصال. ';
        printStatusButtons(status);
      }
      if (cycle < delays.length) {
        printRetryTimer = setTimeout(function () {
          if (token === printLoadToken && printMode && page === printPage && theme === printTheme) startPrintLoad(cycle + 1);
        }, delays[cycle]);
      }
    }
    function loadSource(i) {
      if (token !== printLoadToken || !printMode) return;
      img.dataset.try = String(i); img.dataset.token = String(token);
      // مهلة لكل مصدر: الموقع نفسه أطول (اتصال بطيء يكمل الصورة)، والمرايا
      // الخارجية أقصر فلا يحبس مصدر معلق القارئ دقائق قبل الانتقال للتالية.
      printLoadTimer = setTimeout(function () { failSource(i); }, i === 0 ? 30000 : 10000);
      img.src = urls[i] + (cycle ? '?retry=' + cycle + '-' + i : '');
    }
    img._muPrintFail = failSource;
    loadSource(0);
  }
  var printPage = clampPrintPage(printParams.get('page') || store('rm_mushaf_print_page') || pageForAyah(mark.surah, mark.ayah));
  if (printParams.get('surah')) {
    var qSurah = Math.max(1, Math.min(114, Number(printParams.get('surah')) || 1));
    var qAyah = Math.max(1, Number(printParams.get('ayah')) || 1);
    curSurah = qSurah; mark = { surah: qSurah, ayah: qAyah };
    if (!printParams.get('page')) printPage = pageForAyah(qSurah, qAyah);
  }
  function syncModeButtons() {
    document.querySelectorAll('[data-mu-mode]').forEach(function (b) {
      var on = b.getAttribute('data-mu-mode') === (printMode ? 'print' : 'auto');
      b.className = 'btn ' + (on ? 'gold' : 'ghost');
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function preloadPrintNeighbours(page) {
    // بعد نجاح الصفحة الحالية فقط، والتالية وحدها: لا منافسة لها على اتصال بطيء.
    if (store('rm_lite_diversity') === true) return;
    var conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    var p = page + 1;
    if (p > 604) return;
    setTimeout(function () {
      if (!printMode || printPage !== page) return;
      var im = new Image(); im.crossOrigin = 'anonymous'; im.src = printPageUrls(p)[0];
    }, 800);
  }
  function renderPrintPage(page) {
    var viewer = $('mu-print-view'), img = $('mu-print-img');
    if (!viewer || !img) return;
    printPage = clampPrintPage(page);
    store('rm_mushaf_print_page', printPage);
    var start = printPageStart(printPage), end = printPageEnd(printPage);
    curSurah = start[0]; sel.value = String(start[0]);
    selection = { type: 'ayah', surah: start[0], ayah: start[1],
      text: (bySurah && bySurah[start[0]] && bySurah[start[0]][start[1] - 1]) || '' };
    mark = { surah: start[0], ayah: start[1] }; store('rm_mushaf_mark', mark);
    // مزامنة الوضعين: النص الرقمي المخفي يتبع بداية الصفحة المطبوعة نفسها،
    // فلا يعرض محتوى مختلفاً عند الرجوع إلى «القرآن آلي».
    if (bySurah) { pages = pageChunks(start[0]); curPage = 0;
      pages.forEach(function (pg, i) { pg.forEach(function (pair) { if (pair[0] === start[1]) curPage = i; }); });
      renderPage(0); }
    viewer.hidden = !printMode;
    viewer.classList.toggle('mu-print-dark', printTheme === 'dark');
    viewer.classList.toggle('mu-print-fit', printFit);
    var range = 'سورة ' + SURAHS[start[0] - 1][0] + '، الآية ' + start[1] +
      ' إلى سورة ' + SURAHS[end[0] - 1][0] + '، الآية ' + end[1];
    img.alt = 'صفحة ' + printPage + ' من مصحف المدينة، ' + range;
    var caption = $('mu-print-caption');
    if (caption) caption.textContent = 'صفحة ' + printPage + ' من 604 · ' + range +
      ' · من مصحف المدينة النبوية، مجمع الملك فهد.';
    var pageno = $('mu-print-pageno');
    if (pageno) pageno.textContent = 'صفحة ' + printPage + ' من 604';
    var surahBox = $('mu-print-surahbox');
    if (surahBox) surahBox.textContent = 'سورة ' + SURAHS[start[0] - 1][0];
    var juzBox = $('mu-print-juzbox');
    if (juzBox) juzBox.textContent = 'الجزء ' + juzHizb(start[0], start[1]).juz;
    var input = $('mu-print-page'); if (input) input.value = String(printPage);
    var prev = $('mu-print-prev'), next = $('mu-print-next');
    if (prev) prev.disabled = printPage <= 1;
    if (next) next.disabled = printPage >= 604;
    var themeBtn = $('mu-print-theme');
    if (themeBtn) { themeBtn.setAttribute('aria-pressed', String(printTheme === 'dark'));
      themeBtn.textContent = printTheme === 'dark' ? 'صفحة فاتحة' : 'صفحة ليلية'; }
    var fitBtn = $('mu-print-fit');
    if (fitBtn) { fitBtn.setAttribute('aria-pressed', 'true'); fitBtn.disabled = true;
      fitBtn.textContent = 'الصفحة ثابتة كاملة'; }
    var status = $('mu-print-status');
    var sameLoaded = img.dataset.page === String(printPage) && img.dataset.theme === printTheme &&
      img.dataset.loaded === '1' && img.complete && img.naturalWidth > 0;
    var sameLoading = img.dataset.page === String(printPage) && img.dataset.theme === printTheme &&
      viewer.classList.contains('mu-print-loading');
    if (printMode && !sameLoaded && !sameLoading) startPrintLoad(0);
    else if (sameLoaded && status) status.textContent = '';
    var scroll = $('mu-print-scroll'); if (scroll) { scroll.scrollTop = 0; scroll.scrollLeft = 0; }
    syncPageNav();
    if (bySurah) renderTab();
  }
  function setMushafMode(mode) {
    var wasPrint = printMode;
    printMode = mode === 'print';
    document.body.classList.toggle('mushaf-print', printMode);
    try { localStorage.setItem('mu-mode', printMode ? 'print' : 'auto'); } catch (e) {}
    syncModeButtons();
    var viewer = $('mu-print-view');
    if (printMode) {
      // أول فتح: الصفحة المطلوبة أو المحفوظة؛ والتبديل من الآلي: صفحة الموضع الحالي
      if (!printModeReady || wasPrint) renderPrintPage(printPage);
      else {
        var c = (selection && selection.ayah) ? selection : null;
        var first = (pages[curPage] || [])[0];
        renderPrintPage(pageForAyah(c ? c.surah : curSurah, c ? c.ayah : (first ? first[0] : 1)));
      }
    } else {
      clearPrintTimers(); printLoadToken++;
      if (viewer) viewer.hidden = true;
      if (printModeReady && wasPrint && bySurah) {
        var start = printPageStart(printPage);
        renderSurah(start[0], start[1]);
      } else syncPageNav();
    }
    printModeReady = true;
  }
  (function bindPrintControls() {
    var img = $('mu-print-img'); if (!img) return;
    img.addEventListener('load', function () {
      if (Number(img.dataset.token || 0) !== printLoadToken || !printMode) return;
      clearPrintTimers();
      img.dataset.loaded = '1';
      // نسبة الصفحة الحقيقية تحكم إطارها: لا قص حرف أبداً ولا فراغ مفرط 1.5.82
      if (img.naturalWidth > 0 && img.naturalHeight > 0)
        document.documentElement.style.setProperty('--mu-page-ratio', String(img.naturalWidth / img.naturalHeight));
      var viewer = $('mu-print-view');
      if (viewer) { viewer.classList.remove('mu-print-loading', 'mu-print-error'); viewer.classList.add('mu-print-loaded'); }
      var status = $('mu-print-status'); if (status) status.textContent = '';
      preloadPrintNeighbours(printPage);
    });
    img.addEventListener('error', function () {
      if (Number(img.dataset.token || 0) !== printLoadToken || !printMode) return;
      if (img._muPrintFail) img._muPrintFail(Number(img.dataset.try || 0));
    });
    window.addEventListener('online', function () {
      var viewer = $('mu-print-view');
      if (printMode && viewer && viewer.classList.contains('mu-print-error')) startPrintLoad(0);
    });
    img.addEventListener('dblclick', function (e) { e.preventDefault(); }); // لا تكبير يحرّك الصفحة الثابتة
    var prev = $('mu-print-prev'), next = $('mu-print-next'), go = $('mu-print-go'), input = $('mu-print-page');
    if (prev) prev.addEventListener('click', function () { renderPrintPage(printPage - 1); });
    if (next) next.addEventListener('click', function () { renderPrintPage(printPage + 1); });
    if (go && input) go.addEventListener('click', function () { renderPrintPage(input.value); });
    if (input) input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); renderPrintPage(input.value); }
    });
    var themeBtn = $('mu-print-theme');
    if (themeBtn) themeBtn.addEventListener('click', function () {
      printTheme = printTheme === 'dark' ? 'light' : 'dark';
      store('rm_mushaf_page_theme', printTheme);
      var im = $('mu-print-img'); if (im) im.removeAttribute('src');
      renderPrintPage(printPage);
    });
    var fitBtn = $('mu-print-fit');
    if (fitBtn) fitBtn.addEventListener('click', function (e) { e.preventDefault(); });
  })();

  function ayahWord(n) { return n === 1 ? 'آية واحدة' : n === 2 ? 'آيتان' : n >= 3 && n <= 10 ? n + ' آيات' : n + ' آية'; }
  function ayahCount(surah) {
    return riwaya === 'warsh' && warshCounts ? warshCounts[surah - 1] : SURAHS[surah - 1][1];
  }
  function refreshSurahOptions() {
    Array.prototype.forEach.call(sel.options, function (opt, i) {
      opt.textContent = (i + 1) + '. سورة ' + SURAHS[i][0] + ' (' + ayahWord(ayahCount(i + 1)) + ')';
    });
  }
  function loadTajweedData() {
    if (window.RMTajweed) return Promise.resolve(window.RMTajweed);
    if (!tajweedLoading) tajweedLoading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = '/assets/tajweed-hafs.js?v=20261225j';
      s.onload = function () { resolve(window.RMTajweed); };
      s.onerror = function (e) { tajweedLoading = null; s.remove(); reject(e); };
      document.head.appendChild(s);
    });
    return tajweedLoading;
  }
  // تقسيم كلمة إلى مقاطع ملونة بحسب مواضع التجويد داخل الآية كاملة
  function coloredWord(word, wordStart, anns) {
    var frag = document.createDocumentFragment();
    var cuts = [0, word.length];
    anns.forEach(function (a) {
      var s = a[0] - wordStart, e = a[1] - wordStart;
      if (e > 0 && s < word.length) { cuts.push(Math.max(0, s)); cuts.push(Math.min(word.length, e)); }
    });
    cuts = cuts.filter(function (v, i) { return cuts.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
    for (var i = 0; i + 1 < cuts.length; i++) {
      var seg = word.slice(cuts[i], cuts[i + 1]);
      if (!seg) continue;
      var rule = null;
      anns.forEach(function (a) {
        if (a[0] - wordStart <= cuts[i] && a[1] - wordStart >= cuts[i + 1]) rule = window.RMTajweed.rules[a[2]];
      });
      if (rule && TJ_CLASS[rule]) frag.appendChild(h('span', { class: TJ_CLASS[rule], text: seg }));
      else frag.appendChild(document.createTextNode(seg));
    }
    return frag;
  }
  SURAHS.forEach(function (s, i) {
    sel.appendChild(h('option', { value: i + 1, text: (i + 1) + '. سورة ' + s[0] + ' (' + s[1] + ' آية)' }));
  });

  function applyFont() {
    var box = $('mu-text'); if (!box) return;
    // 1.5.81 بطلب وليد من الفيديو: القرآن الآلي تمرير عمودي مستمر،
    // فلا تصغير خط لإدخال صفحة ثابتة في الشاشة.
    box.style.fontSize = (1.45 * fontScale) + 'rem'; store('rm_mushaf_font', fontScale);
  }
  function pageChunks(num) {
    // صفحة قراءة في الموقع: مجموعة آيات بنحو 85 كلمة كشاشة الفيديو، ليست صفحة مصحف المدينة
    var ayahs = (bySurah && bySurah[num]) || [], out = [], cur = [], words = 0;
    ayahs.forEach(function (a, i) {
      if (!a) return;
      var w = a.split(/\s+/).length;
      if (cur.length && words + w > 85) { out.push(cur); cur = []; words = 0; }
      cur.push([i + 1, a]); words += w;
    });
    if (cur.length) out.push(cur);
    return out.length ? out : [[]];
  }
  function selLabel() {
    if (!selection) return 'لم تحدد شيئاً بعد: اضغط كلمة أو رقم آية، أو استخدم أزرار تحديد الصفحة والسورة.';
    var sName = SURAHS[selection.surah - 1][0];
    if (selection.type === 'word') return 'المحدد: كلمة «' + selection.word + '» — سورة ' + sName + '، الآية ' + selection.ayah;
    if (selection.type === 'ayah') return 'المحدد: سورة ' + sName + '، الآية ' + selection.ayah;
    if (selection.type === 'page') return 'المحدد: صفحة القراءة ' + (selection.page + 1) + ' من سورة ' + sName + ' (الآيات ' + selection.from + '–' + selection.to + ')';
    return 'المحدد: سورة ' + sName + ' كاملة (' + ayahWord(ayahCount(selection.surah)) + ')';
  }
  function paintSelection() {
    document.querySelectorAll('#mu-text .mu-word,#mu-text .ayah').forEach(function (el) {
      el.classList.remove('mu-selected');
    });
    if (!selection) return;
    var q = '#mu-text .ayah';
    if (selection.type === 'word') q = '#mu-text .mu-word[data-s="' + selection.surah + '"][data-a="' + selection.ayah + '"][data-w="' + selection.wi + '"]';
    else if (selection.type === 'ayah') q = '#mu-text .ayah[data-a="' + selection.ayah + '"]';
    else if (selection.type === 'page') q = '#mu-text .ayah';
    document.querySelectorAll(q).forEach(function (el) { el.classList.add('mu-selected'); });
  }
  function select(selObj) {
    selection = selObj;
    if (selObj && selObj.ayah) { mark = { surah: selObj.surah, ayah: selObj.ayah }; store('rm_mushaf_mark', mark); store('rm_mushaf_page', { surah: curSurah, page: curPage, ayah: selObj.ayah }); }
    $('mu-sel-label').textContent = selLabel();
    paintSelection(); renderTab(); syncInfoStrip();
    // في ملء الشاشة اللوحة مخفية حتى تُفتح؛ نقر كلمة/آية يفتحها وإلا رأى القارئ التظليل فقط
    if (selObj && document.body.classList.contains('mu-full')) document.body.classList.add('mu-panel-open');
    // ثبات القراءة: التحديد لا يحرّك الصفحة أبداً؛ اللوحة أسفل النص يصلها القارئ بنفسه
  }

  function note(text) { return h('p', { class: 'small muted', text: text }); }
  function item(title, body, src) {
    return h('article', { class: 'card' }, h('h3', { text: title }), h('p', { text: body }),
      src ? note('المصدر: ' + src + ' · شرح/ملخص بصياغة الموقع، لا نص منقول حرفياً') : null);
  }
  function extLink(url, text) {
    return h('p', {}, h('a', { class: 'btn sm gold', href: url, rel: 'noopener noreferrer', target: '_blank', text: text }));
  }
  function tabMeanings(box) {
    var sName = SURAHS[selection.surah - 1][0];
    var hits = GHARIB.filter(function (g) {
      if (g[0] !== sName) return false;
      if (selection.type === 'word') return norm(selection.word).indexOf(norm(g[1]).split(' ')[0]) !== -1 || norm(g[1]).indexOf(norm(selection.word)) !== -1;
      return norm(selection.text).indexOf(norm(g[1])) !== -1;
    });
    if (hits.length) hits.forEach(function (g) { box.appendChild(item(g[1], g[2], 'مفردات ألفاظ القرآن للراغب الأصفهاني والتفسير الميسر لمجمع الملك فهد، ملخصاً')); });
    else box.appendChild(item('لا معنى محفوظ عندنا لهذا التحديد',
      'بيانات غريب القرآن في موقعنا مختارة (' + GHARIB.length + ' كلمة) وليست كل كلمات القرآن، ولا نخترع معنى. ابحث في صفحة غريب القرآن أو في موسوعة القرآن الكريم الموثوقة.',
      'قاعدة المصادر في الموقع'));
    box.appendChild(extLink('/gharib.html', 'صفحة غريب القرآن في الموقع'));
    box.appendChild(extLink('https://quranenc.com/ar', 'موسوعة القرآن الكريم — ترجمات وتفسير ميسر'));
  }
  function tabTajweed(box) {
    var found = tajweedFind(selection.text);
    if (!found.length) box.appendChild(item('لا حكم ظاهر في هذا التحديد', 'جرّب تحديد آية كاملة؛ الكشف هنا من علامات النص نفسه.', 'تحفة الأطفال والجزرية'));
    found.forEach(function (f) { box.appendChild(item(f[0] + ' — في: ' + f[1], f[2], f[3])); });
    box.appendChild(note('الكشف آلي إرشادي من حروف النص المحدد وعلاماته، وشرحه بصياغة الموقع؛ إتقان التجويد بالمشافهة والتلقي على شيخ متقن.'));
    box.appendChild(extLink('/tajweed.html', 'صفحة التجويد المبسط في الموقع'));
  }
  function tabIrab(box) {
    var hits = IRAB.filter(function (r) {
      return r[0] === selection.surah && (selection.type === 'surah' || selection.type === 'page'
        ? (r[1] >= (selection.from || 1) && r[1] <= (selection.to || 9999)) : r[1] === selection.ayah);
    });
    if (hits.length) hits.forEach(function (r) {
      box.appendChild(item('إعراب سورة ' + SURAHS[r[0] - 1][0] + ' — الآية ' + r[1], r[2], r[3] + '، ملخصاً'));
    });
    else box.appendChild(item('لا إعراب محفوظ عندنا لهذا التحديد',
      'بيانات الإعراب في موقعنا آيات قصيرة مختارة (' + IRAB.length + ' مواضع) وليست إعراب القرآن كله، ولا نخترع إعراباً. اقرأ إعراب آيتك في كتب إعراب القرآن عند أصحابها في المكتبة الشاملة.',
      'قاعدة المصادر في الموقع'));
    box.appendChild(extLink('/irab.html', 'صفحة الإعراب في الموقع'));
    box.appendChild(extLink('https://shamela.ws/', 'المكتبة الشاملة — كتب إعراب القرآن'));
  }
  // تفسير موجز بصياغة الموقع لآيات مختارة، موسوم بوضوح، مستند إلى التفسير الميسر والسعدي
  var TAFSIR_BRIEF = {
    '1:1':'يبدأ المؤمن أعماله مستعيناً بالله، الرحمن الذي وسعت رحمته كل شيء، الرحيم بعباده المؤمنين.',
    '1:2':'الحمد والثناء الكامل لله وحده، رب الخلق كلهم ومدبر أمرهم.',
    '1:3':'الرحمن الرحيم: اسمان يدلان على سعة رحمة الله وعنايته بعباده.',
    '1:4':'الله وحده مالك يوم الجزاء والحساب، لا يملك أحد فيه شيئاً إلا بإذنه.',
    '1:5':'نخصك وحدك بالعبادة، ونستعين بك وحدك على كل أمرنا.',
    '1:6':'دلنا يا ربنا وثبتنا على الطريق المستقيم الموصل إلى رضاك وجنتك.',
    '1:7':'طريق الذين أنعمت عليهم بالهداية من النبيين والصديقين والشهداء والصالحين، لا طريق المغضوب عليهم الذين عرفوا الحق وتركوه، ولا الضالين الذين لم يهتدوا إليه.',
    '2:255':'الله وحده المعبود بحق، الحي الكامل الحياة، القائم على خلقه بالحفظ والتدبير، لا يغلبه نعاس ولا نوم، له ملك السماوات والأرض، لا يشفع عنده أحد إلا بإذنه، يعلم ما كان وما يكون، وسع كرسيه السماوات والأرض ولا يثقله حفظهما، وهو العلي العظيم.',
    '94:5':'إن مع الشدة والضيق فرجاً وسعة من الله، فلا ييأس المؤمن.',
    '94:6':'تأكيد لوعد الله: مع كل عسر يسر يصاحبه ويغلبه.',
    '112:1':'قل يا محمد: الله واحد متفرد بالألوهية والكمال، لا شريك له.',
    '112:2':'الله الصمد: السيد الكامل الذي يقصده الخلق في حوائجهم.',
    '112:3':'تنزه الله عن الولد والوالد، فلا مثيل له ولا نظير.',
    '112:4':'ولم يكن له شبيه ولا مكافئ في ذاته وصفاته وأفعاله.',
    '113:1':'قل: أستجير وأعتصم برب الصبح الذي فلق الظلمة بالنور.',
    '114:1':'قل: أستجير برب الناس، مربيهم ومالك أمرهم.',
    '108:1':'أعطاك الله يا محمد الخير الكثير، ومنه نهر الكوثر في الجنة.',
    '110:1':'إذا جاء نصر الله وفتح مكة، فذلك علامة قرب أجل النبي ﷺ وتمام الرسالة.',
    '103:2':'إن الإنسان في هلاك وخسران إن لم يؤمن ويعمل صالحاً.',
    '97:1':'أنزل الله القرآن في ليلة القدر المباركة ذات الشرف العظيم.'
  };
  var tafsirCache = {};
  function fetchTafsirSurah(surah) {
    if (!tafsirCache[surah]) {
      tafsirCache[surah] = fetch('https://quranenc.com/api/v1/translation/sura/arabic_moyassar/' + surah)
        .then(function (r) { if (!r.ok) throw new Error('tafsir'); return r.json(); })
        .then(function (d) {
          var map = {};
          (d.result || []).forEach(function (x) { map[Number(x.aya)] = x.translation; });
          return map;
        }).catch(function (e) { delete tafsirCache[surah]; throw e; });
    }
    return tafsirCache[surah];
  }
  function tabTafsir(box) {
    var s = selection.surah;
    var from = selection.type === 'surah' ? 1 : (selection.from || selection.ayah || 1);
    var to = selection.type === 'surah' ? SURAHS[s - 1][1] : (selection.to || selection.ayah || from);
    // ملخص الموقع أولاً حيث وُجد
    for (var a = from; a <= to; a++) {
      var brief = TAFSIR_BRIEF[s + ':' + a];
      if (brief) box.appendChild(item('تفسير موجز — سورة ' + SURAHS[s - 1][0] + '، الآية ' + a, brief,
        'ملخص بصياغة الموقع مستند إلى التفسير الميسر لمجمع الملك فهد وتفسير السعدي'));
    }
    var holder = h('div', { class: 'grid mu-tafsir-holder' });
    holder.appendChild(h('p', { class: 'mu-loading', text: 'جارٍ جلب التفسير الميسر لهذا التحديد من مصدره الرسمي…' }));
    box.appendChild(holder);
    fetchTafsirSurah(s).then(function (map) {
      holder.textContent = '';
      var shown = 0;
      for (var a2 = from; a2 <= to; a2++) {
        if (!map[a2]) continue;
        shown++;
        var art = h('article', { class: 'card' },
          h('h3', { text: 'التفسير الميسر — سورة ' + SURAHS[s - 1][0] + '، الآية ' + a2 }),
          h('p', { class: 'mu-tafsir-text', text: map[a2] }),
          note('المصدر: التفسير الميسر — الناشر: مجمع الملك فهد لطباعة المصحف الشريف — عبر موسوعة القرآن الكريم — الإصدار 1.0.0، يُعرض كما هو دون تغيير'));
        holder.appendChild(art);
      }
      if (!shown) holder.appendChild(item('تعذر جلب التفسير الآن',
        'لم يصلنا التفسير من مصدره الرسمي؛ افتحه في موضعه من الروابط أسفله، ولا نخترع تفسيراً.',
        'موسوعة القرآن الكريم'));
    }).catch(function () {
      holder.textContent = '';
      holder.appendChild(item('تعذر جلب التفسير الآن',
        'تحقق من اتصالك ثم أعد فتح تبويب التفسير، أو افتح التفسير في موضعه من الروابط أسفله.',
        'موسوعة القرآن الكريم'));
    });
    box.appendChild(extLink('https://quranenc.com/ar/browse/arabic_moyassar/' + s + '/' + from, 'التفسير الميسر في موسوعة القرآن الكريم'));
    box.appendChild(extLink('https://quran.com/ar/' + s + '/' + from, 'تفسير الآية في موقع القرآن الكريم'));
    box.appendChild(extLink('/tafsir.html', 'صفحة التفسير الميسر في الموقع'));
  }
  function tabAsbab(box) {
    var hits = ASBAB.filter(function (r) {
      if (r[0] !== selection.surah) return false;
      if (selection.type === 'surah') return true;
      if (selection.type === 'page') return r[2] >= selection.from && r[1] <= selection.to;
      return selection.ayah >= r[1] && selection.ayah <= r[2];
    });
    if (hits.length) hits.forEach(function (r) {
      box.appendChild(item('سبب نزول سورة ' + SURAHS[r[0] - 1][0] + ' (الآيات ' + r[1] + '–' + r[2] + ')', r[3], r[4]));
    });
    else box.appendChild(item('لا سبب نزول ثابت محفوظ عندنا لهذا التحديد',
      'ليس لكل آية سبب نزول خاص، وكثير من الروايات ضعيفة أو مرسلة؛ بياناتنا مختارة مما ثبت في الصحيح أو اشتهر (' + ASBAB.length + ' مواضع)، ولا نخترع سبباً. العبرة بعموم اللفظ لا بخصوص السبب عند جمهور الأصوليين.',
      'كتب أسباب النزول، وقاعدة المصادر في الموقع'));
    box.appendChild(extLink('/asbab.html', 'صفحة أسباب النزول في الموقع'));
  }
  var TABS = [['meanings', 'المعاني', tabMeanings], ['tajweed', 'أحكام التجويد', tabTajweed],
    ['irab', 'الإعراب', tabIrab], ['tafsir', 'التفسير', tabTafsir], ['asbab', 'سبب النزول', tabAsbab]];
  function renderTab() {
    var box = $('mu-tab-body'); if (!box) return;
    box.textContent = '';
    document.querySelectorAll('#mu-tabs [data-tab]').forEach(function (b) {
      var on = b.getAttribute('data-tab') === activeTab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.className = 'btn sm ' + (on ? 'gold' : 'ghost');
    });
    if (!bySurah) {
      box.appendChild(item('الواجهة جاهزة وتنتظر نص المصحف المرخص',
        'اضغط كلمة أو آية بعد رفع ملف مشروع التنزيل الرسمي وستظهر هنا المعاني وأحكام التجويد والإعراب والتفسير وسبب النزول للجزء المحدد، بمصادرها المسماة وحدودها الصريحة.',
        'مشروع التنزيل برخصته'));
      return;
    }
    if (!selection) { box.appendChild(note('حدّد كلمة أو آية أو صفحة أو سورة أولاً، وستظهر النتائج هنا.')); return; }
    if (riwaya === 'warsh') {
      box.appendChild(item('تبويبات المعاني والتجويد والإعراب والتفسير وسبب النزول مبنية على ترقيم حفص',
        'ترقيم آيات رواية ورش يختلف عن حفص (البقرة 285 آية في ورش و286 في حفص)، فلا نربط هذه التبويبات بآيات ورش دون خريطة مقابلة موثقة، ولا نخمّن. ارجع إلى رواية حفص من الضبط لاستخدامها، ونص ورش للقراءة كما هو من مجمع الملك فهد.',
        'بيانات مجمع الملك فهد لرواية ورش، وقاعدة المصادر في الموقع'));
      return;
    }
    TABS.forEach(function (t) { if (t[0] === activeTab) t[2](box); });
  }

  function savePage() {
    var first = (pages[curPage] || [])[0];
    savedPage = { surah: curSurah, page: curPage, ayah: first ? first[0] : 1 };
    store('rm_mushaf_page', savedPage);
  }
  // بدايات الأحزاب الستين (سورة، آية) بتقسيم مصحف المدينة كما في بيانات مشروع التنزيل
  var HIZB = [[1,1],[2,75],[2,142],[2,203],[2,253],[3,15],[3,93],[3,171],[4,24],[4,88],[4,148],[5,27],[5,82],[6,36],[6,111],[7,1],[7,88],[7,171],[8,41],[9,34],[9,93],[10,26],[11,6],[11,84],[12,53],[13,19],[15,1],[16,51],[17,1],[17,99],[18,75],[20,1],[21,1],[22,1],[23,1],[24,21],[25,21],[26,111],[27,56],[28,51],[29,46],[31,22],[33,31],[34,24],[36,28],[37,145],[39,32],[40,41],[41,47],[43,24],[46,1],[48,18],[51,31],[55,1],[58,1],[62,1],[67,1],[72,1],[78,1],[87,1]];
  function juzHizb(surah, ayah) {
    var hz = 1;
    HIZB.forEach(function (b, i) { if (surah > b[0] || (surah === b[0] && ayah >= b[1])) hz = i + 1; });
    return { hizb: hz, juz: Math.ceil(hz / 2) };
  }
  function syncInfoStrip() {
    var set0 = function (id, t) { var el = $(id); if (el) el.textContent = t; };
    if (printMode) {
      var st = printPageStart(printPage), jhp = juzHizb(st[0], st[1]);
      set0('mu-info-surah', 'سورة: ' + SURAHS[st[0] - 1][0]);
      set0('mu-info-juz', 'جزء: ' + jhp.juz);
      set0('mu-info-hizb', 'حزب: ' + jhp.hizb);
      set0('mu-info-wird', 'ورد: ' + jhp.juz);
      set0('mu-info-page', 'صفحة المصحف: ' + printPage + ' من 604');
      return;
    }
    var first = (pages[curPage] || [])[0];
    var ayah = (selection && selection.surah === curSurah && selection.ayah) ? selection.ayah : (first ? first[0] : 1);
    var jh = juzHizb(curSurah, ayah);
    var set = function (id, t) { var el = $(id); if (el) el.textContent = t; };
    set('mu-info-surah', 'سورة: ' + SURAHS[curSurah - 1][0]);
    set('mu-info-juz', 'جزء: ' + jh.juz);
    set('mu-info-hizb', 'حزب: ' + jh.hizb);
    set('mu-info-wird', 'ورد: ' + jh.juz);
    set('mu-info-page', 'صفحة المصحف: ' + pageForAyah(curSurah, ayah) + ' من 604');
  }
  function syncPageNav() {
    syncSurahNav();
    if (printMode) {
      var stp = printPageStart(printPage);
      document.querySelectorAll('[data-mu-page="-1"]').forEach(function (b) { b.disabled = printPage <= 1; });
      document.querySelectorAll('[data-mu-page="1"]').forEach(function (b) { b.disabled = printPage >= 604; });
      var plabel = 'مصحف المدينة · صفحة ' + printPage + ' من 604 · سورة ' + SURAHS[stp[0] - 1][0];
      document.querySelectorAll('.mu-page-label').forEach(function (el) { el.textContent = plabel; });
      var pmain = $('mu-page-label');
      if (pmain) pmain.textContent = plabel + ' — تبدأ بالآية ' + stp[1];
      syncInfoStrip();
      return;
    }
    if (!pages.length) { syncInfoStrip(); return; }
    var atStart = curSurah === 1;
    var atEnd = curSurah === 114;
    document.querySelectorAll('[data-mu-page="-1"]').forEach(function (b) { b.disabled = atStart; });
    document.querySelectorAll('[data-mu-page="1"]').forEach(function (b) { b.disabled = atEnd; });
    var label = 'سورة ' + SURAHS[curSurah - 1][0] + ' · تمرير عمودي مستمر · ' + ayahCount(curSurah) + ' آية';
    document.querySelectorAll('.mu-page-label').forEach(function (el) { el.textContent = label; });
    syncInfoStrip();
    var main = $('mu-page-label');
    if (main) main.textContent = label + ' — مرّر عمودياً كالفيديو، والسورة التالية بعد آخر آية';
  }
  // 1.5.65 كالفيديو: اسم السورة الحالية كبيراً في الشريط العلوي وبجانبيه
  // السابقة والتالية، والضغط على أي منهما ينتقل إليها.
  function syncSurahNav() {
    var prev = $('mu-surah-prev-name'), cur = $('mu-surah-cur-name'), next = $('mu-surah-next-name');
    if (!cur) return;
    cur.textContent = SURAHS[curSurah - 1][0];
    if (prev) { prev.textContent = curSurah > 1 ? SURAHS[curSurah - 2][0] : ''; prev.disabled = curSurah <= 1; }
    if (next) { next.textContent = curSurah < 114 ? SURAHS[curSurah][0] : ''; next.disabled = curSurah >= 114; }
  }
  (function () {
    var prev = $('mu-surah-prev-name'), next = $('mu-surah-next-name');
    if (prev) prev.addEventListener('click', function () { if (curSurah > 1) renderSurah(curSurah - 1, null, 0, -1); });
    if (next) next.addEventListener('click', function () { if (curSurah < 114) renderSurah(curSurah + 1, null, 0, 1); });
  })();
  function renderPage(direction) {
    var box = $('mu-text');
    // ثبات القراءة: نحفظ موضع التمرير قبل استبدال النص ونعيده كما هو، فلا تقفز الصفحة
    var keepY = window.scrollY || window.pageYOffset || 0;
    box.textContent = '';
    box.classList.remove('mu-flip-next', 'mu-flip-prev');
    if (direction) { void box.offsetWidth; box.classList.add(direction > 0 ? 'mu-flip-next' : 'mu-flip-prev'); }
    var sName = SURAHS[curSurah - 1][0];
    var allAyahs = []; pages.forEach(function (pg) { pg.forEach(function (pair) { allAyahs.push(pair); }); });
    var totalWords = allAyahs.reduce(function (a, x) { return a + x[1].split(/\s+/).length; }, 0);
    box.classList.toggle('mu-center', totalWords < 70);
    syncSurahNav();
    allAyahs.forEach(function (pair) {
      var ayahNum = pair[0], text = pair[1];
      var span = h('p', { class: 'ayah', 'data-a': ayahNum });
      // البسملة في أول السورة سطر مستقل متمركز كالمصحف، لا مدمجة في فقرة
      // الآية الأولى؛ فصل عرض فقط: الكلمات وترتيبها ومواضعها كما هي حرفاً.
      var words0 = text.split(' ');
      var basmalaEl = null;
      if (ayahNum === 1 && curSurah !== 1 && curSurah !== 9 && words0.length > 4 &&
          norm(words0.slice(0, 4).join(' ')) === norm('بسم الله الرحمن الرحيم')) {
        basmalaEl = h('p', { class: 'mu-basmala', 'data-a': ayahNum, 'aria-label': 'البسملة في أول السورة' });
      }
      var anns = (tajweedColor && riwaya === 'hafs' && window.RMTajweed)
        ? (window.RMTajweed.data[curSurah + ':' + ayahNum] || []) : [];
      var offset = 0;
      text.split(' ').forEach(function (w, wi) {
        if (!w) { offset += 1; return; }
        var word = h('span', { class: 'mu-word', 'data-s': curSurah, 'data-a': ayahNum, 'data-w': wi,
          title: 'اضغط لتحديد الكلمة' });
        if (anns.length) word.appendChild(coloredWord(w, offset, anns));
        else word.textContent = w;
        offset += w.length + 1;
        word.addEventListener('click', function (e) {
          e.stopPropagation();
          select({ type: 'word', surah: curSurah, ayah: ayahNum, wi: wi, word: w, text: text });
        });
        var host = (basmalaEl && wi < 4) ? basmalaEl : span;
        host.appendChild(word); host.appendChild(document.createTextNode(' '));
      });
      var num = h('span', { class: 'ayah-num', title: 'الآية ' + ayahNum + ' — اضغط لتحديدها', 'aria-label': 'الآية ' + ayahNum,
        text: '(' + ayahNum + ')' });
      num.addEventListener('click', function (e) {
        e.stopPropagation();
        select({ type: 'ayah', surah: curSurah, ayah: ayahNum, text: text });
      });
      span.appendChild(num);
      if (basmalaEl) box.appendChild(basmalaEl);
      box.appendChild(span);
    });
    box.classList.toggle('mu-warsh', riwaya === 'warsh');
    box.appendChild(h('span', { class: 'mu-src', text: 'سورة ' + sName + ' كاملة بتمرير عمودي مستمر' + (riwaya === 'warsh'
      ? ' · رواية ورش عن نافع، نص وخط مجمع الملك فهد دون تغيير حرف'
      : ' · رواية حفص، نص مشروع التنزيل برخصته دون تغيير حرف') }));
    box.scrollLeft = 0;
    if (pendingAyah) {
      var target = box.querySelector('.ayah[data-a="' + pendingAyah + '"]');
      if (target) box.scrollTop = Math.max(0, target.offsetTop - box.offsetTop - 10);
      visibleAyah = pendingAyah; pendingAyah = null;
    } else if (!direction) { /* إعادة رسم (تجويد/خط) تبقي موضع التمرير */ }
    else box.scrollTop = direction > 0 ? 0 : Math.max(0, box.scrollHeight - box.clientHeight);
    syncPageNav(); savePage();
    applyFont(); paintSelection();
    if (keepY && Math.abs((window.scrollY || 0) - keepY) > 1) {
      try { window.scrollTo({ top: keepY, left: 0, behavior: 'instant' }); }
      catch (e) { window.scrollTo(0, keepY); }
    }
  }
  function goPage(delta) {
    if (!delta) return;
    if (printMode) { renderPrintPage(printPage + delta); return; }
    if (!bySurah) return;
    // 1.5.81: الزرّان يمرّران شاشة عمودياً داخل السورة كالفيديو،
    // وعند آخرها/أولها ينتقلان إلى السورة التالية/السابقة.
    var box = $('mu-text');
    var step = Math.max(240, Math.round(box.clientHeight * 0.9));
    if (delta > 0) {
      if (box.scrollTop + box.clientHeight < box.scrollHeight - 24) box.scrollBy({ top: step, behavior: 'smooth' });
      else if (curSurah < 114) renderSurah(curSurah + 1, 1, 0, 1);
    } else {
      if (box.scrollTop > 24) box.scrollBy({ top: -step, behavior: 'smooth' });
      else if (curSurah > 1) renderSurah(curSurah - 1, ayahCount(curSurah - 1), -1, -1);
    }
  }
  function renderSurah(num, scrollAyah, targetPage, direction) {
    curSurah = num; sel.value = String(num);
    if (printMode) {
      if (bySurah) {
        pages = pageChunks(num); curPage = 0;
        pages.forEach(function (pg, i) { pg.forEach(function (pair) { if (pair[0] === (scrollAyah || 1)) curPage = i; }); });
      }
      renderPrintPage(pageForAyah(num, scrollAyah || 1));
      return;
    }
    if (!bySurah) { renderTab(); return; }
    pages = pageChunks(num); curPage = 0;
    if (typeof targetPage === 'number') curPage = targetPage < 0 ? pages.length - 1 : Math.min(targetPage, pages.length - 1);
    if (scrollAyah) { pendingAyah = scrollAyah;
      pages.forEach(function (p, i) { p.forEach(function (pair) { if (pair[0] === scrollAyah) curPage = i; }); }); }
    renderPage(direction || 0);
  }
  function missingNote() {
    var el = $('mu-status'); el.textContent = '';
    el.appendChild(h('div', { class: 'alert warning' },
      h('p', { text: 'نص المصحف المرخص لم يُرفع بعد إلى هذا الموقع، ولذلك لا نعرض نصاً قرآنياً من الذاكرة. واجهة التحديد والتبويبات جاهزة وتعمل فور رفع الملف.' }),
      h('p', { class: 'small', text: 'لصاحب الموقع: ضع ملف نص القرآن المرخص في مكانه المخصص في الموقع، وسيعمل المصحف والبحث فوراً دون تغيير في الكود.' }),
      h('p', {}, h('a', { href: 'https://tanzil.net/download', rel: 'noopener noreferrer', target: '_blank', text: 'صفحة تنزيل مشروع التنزيل الرسمية' }))));
  }

  // تبويبات وأزرار التحديد
  var tabsBox = $('mu-tabs');
  TABS.forEach(function (t) {
    tabsBox.appendChild(h('button', { class: 'btn sm ghost', type: 'button', role: 'tab',
      'data-tab': t[0], text: t[1], onclick: function () { activeTab = t[0]; renderTab(); } }));
  });
  $('mu-sel-page').addEventListener('click', function () {
    if (printMode) {
      var stp2 = printPageStart(printPage);
      select({ type: 'ayah', surah: stp2[0], ayah: stp2[1],
        text: (bySurah && bySurah[stp2[0]] && bySurah[stp2[0]][stp2[1] - 1]) || '' });
      return;
    }
    if (!bySurah) return window.RM.toast('ينتظر ملف نص القرآن المرخص', true);
    var box = $('mu-text'), vis = [];
    box.querySelectorAll('.ayah').forEach(function (el) {
      if (el.offsetTop + el.offsetHeight > box.scrollTop && el.offsetTop < box.scrollTop + box.clientHeight)
        vis.push([Number(el.getAttribute('data-a')), (bySurah[curSurah] || [])[Number(el.getAttribute('data-a')) - 1] || '']);
    });
    if (!vis.length) vis = pages[curPage] || [];
    select({ type: 'page', surah: curSurah, page: curPage, ayah: vis.length ? vis[0][0] : 1,
      from: vis.length ? vis[0][0] : 1, to: vis.length ? vis[vis.length - 1][0] : 1,
      text: vis.map(function (x) { return x[1]; }).join(' ') });
  });
  $('mu-sel-surah').addEventListener('click', function () {
    if (!bySurah) return window.RM.toast('ينتظر ملف نص القرآن المرخص', true);
    select({ type: 'surah', surah: curSurah, ayah: 1, from: 1, to: ayahCount(curSurah),
      text: (bySurah[curSurah] || []).filter(Boolean).join(' ') });
  });
  document.querySelectorAll('[data-mu-page]').forEach(function (b) {
    b.addEventListener('click', function () { goPage(Number(b.getAttribute('data-mu-page'))); });
  });
  // سحب كالمصحف العربي: يميناً = الصفحة التالية، يساراً = السابقة.
  // لا يقلب عند التمرير العمودي، ولا يلغي تحديد كلمة بنقرة عادية.
  (function () {
    var box = $('mu-text'), start = null, suppressClickUntil = 0;
    function point(e) {
      var t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]) || e;
      return { x: t.clientX, y: t.clientY, time: Date.now() };
    }
    function down(e) {
      // قلب مقصود فقط: لمسة واحدة، لا تبدأ من زر أو رابط أو حقل
      if (e.touches && e.touches.length > 1) { start = null; return; }
      if (e.target && e.target.closest && e.target.closest('button,a,select,input,textarea')) { start = null; return; }
      start = point(e);
      try { if (e.pointerId != null && e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    }
    function up(e) {
      if (!start) return;
      var end = point(e), dx = end.x - start.x, dy = end.y - start.y, dt = end.time - start.time;
      start = null;
      // سحب أفقي واضح وسريع نسبياً؛ التمرير العمودي واللمس الخفيف لا يقلبان الصفحة
      if (Math.abs(dx) >= 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && dt < 900) {
        suppressClickUntil = Date.now() + 400;
        goPage(dx > 0 ? 1 : -1);
      }
    }
    var swipeBoxes = [$('mu-print-scroll')].filter(Boolean); // الآلي تمرير عمودي، والمطبوع قلب بالسحب
    swipeBoxes.forEach(function (sb) {
      if (window.PointerEvent) {
        sb.addEventListener('pointerdown', down);
        sb.addEventListener('pointerup', up);
        sb.addEventListener('pointercancel', up); // إلغاء المتصفح للسحب الأفقي لا يضيّع قلب الصفحة
      } else {
        sb.addEventListener('touchstart', down, { passive: true });
        sb.addEventListener('touchend', up, { passive: true });
      }
      sb.addEventListener('click', function (e) {
        if (Date.now() < suppressClickUntil) { e.preventDefault(); e.stopPropagation(); }
      }, true);
    });
    document.addEventListener('keydown', function (e) {
      // الأسهم تقلب فقط والقارئ داخل نص المصحف أو أزرار صفحاته، لا أثناء قراءة اللوحة
      var t = e.target;
      if (!t || !(t === document.body || (t.closest && t.closest('#mu-text,#mu-print-view,.mu-page-nav')))) return;
      if (!printMode) return; // الأسهم العمودية تمرّر الآلي طبيعياً
      if (e.key === 'ArrowLeft') goPage(1);
      else if (e.key === 'ArrowRight') goPage(-1);
    });
  })();
  // 1.5.64 بطلب وليد من فيديو هاتفه: تثبيت الصفحة في قسم المصحف حتى
  // لا تتحرك. نمنع تمرير اللمس والعجلة والارتداد على سطحي القراءة،
  // ويبقى قلب الصفحة بالسحب الأفقي المقصود (pointerup أعلاه) والأزرار،
  // ولوحة التفسير والضبط والعلامات وحدها قابلة للتمرير عند فتحها.
  (function () {
    var ps = $('mu-print-scroll');
    if (ps) {
      ps.addEventListener('touchmove', function (e) {
        if (document.body.classList.contains('mu-full')) e.preventDefault();
      }, { passive: false });
      ps.addEventListener('wheel', function (e) {
        if (document.body.classList.contains('mu-full')) e.preventDefault();
      }, { passive: false });
      ps.addEventListener('scroll', function () {
        if (ps.scrollTop) ps.scrollTop = 0;
        if (ps.scrollLeft) ps.scrollLeft = 0;
      }, { passive: true });
    }
    // تتبع الآية الظاهرة أثناء التمرير العمودي لحفظ الموضع وشريط المعلومات
    var box = $('mu-text'), ticking = false;
    if (box) box.addEventListener('scroll', function () {
      if (printMode || ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var els = box.querySelectorAll('.ayah'), found = visibleAyah;
        for (var i = 0; i < els.length; i++) {
          if (els[i].offsetTop + els[i].offsetHeight > box.scrollTop + 8) { found = Number(els[i].getAttribute('data-a')); break; }
        }
        if (found && found !== visibleAyah) {
          visibleAyah = found;
          mark = { surah: curSurah, ayah: found }; store('rm_mushaf_mark', mark);
          store('rm_mushaf_page', { surah: curSurah, page: curPage, ayah: found });
          syncInfoStrip();
        }
      });
    }, { passive: true });
  })();
  var muResizeTimer = null;
  function muRefit() {
    if (muResizeTimer) clearTimeout(muResizeTimer);
    muResizeTimer = setTimeout(function () {
      var t = $('mu-text'); if (t) { t.scrollLeft = 0; }
      var ps = $('mu-print-scroll'); if (ps) { ps.scrollTop = 0; ps.scrollLeft = 0; }
      applyFont();
    }, 120);
  }
  window.addEventListener('resize', muRefit);
  window.addEventListener('orientationchange', muRefit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { applyFont(); });
  sel.addEventListener('change', function () { selection = null; $('mu-sel-label').textContent = selLabel(); renderSurah(Number(sel.value)); renderTab(); });
  $('mu-prev').addEventListener('click', function () { renderSurah(Math.max(1, curSurah - 1)); });
  $('mu-next').addEventListener('click', function () { renderSurah(Math.min(114, curSurah + 1)); });
  $('mu-bookmark').addEventListener('click', function () { var sp = store('rm_mushaf_page') || savedPage; if (sp && sp.surah) renderSurah(sp.surah, sp.ayah, sp.page); else renderSurah(mark.surah, mark.ayah); });
  $('mu-font-up').addEventListener('click', function () { fontScale = Math.min(1.8, fontScale + 0.15); applyFont(); });
  $('mu-font-down').addEventListener('click', function () { fontScale = Math.max(0.7, fontScale - 0.15); applyFont(); });


  // أشرطة كيفية صفحة المصحف: ضبط، علامات متعددة، تفسير/معنى/إعراب، استماع، مشاركة، نسخ، حفظ علامة
  function toast(t, bad) { if (window.RM && window.RM.toast) window.RM.toast(t, bad); }
  function curAyah() {
    if (printMode) {
      var stc = printPageStart(printPage);
      return { surah: stc[0], ayah: stc[1],
        text: (bySurah && bySurah[stc[0]] && bySurah[stc[0]][stc[1] - 1]) || '' };
    }
    if (selection && selection.ayah) return { surah: selection.surah, ayah: selection.ayah, text: selection.text || '' };
    var first = (pages[curPage] || [])[0];
    return { surah: curSurah, ayah: first ? first[0] : 1, text: first ? first[1] : '' };
  }
  function ayahText(c) {
    var t = c.text;
    if (!t && bySurah && bySurah[c.surah]) t = bySurah[c.surah][c.ayah - 1] || '';
    return t + ' — سورة ' + SURAHS[c.surah - 1][0] + '، الآية ' + c.ayah;
  }
  function copyText(t) {
    function done() { toast('نُسخت الآية'); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(done, function () { fallback(); }); }
    else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('تعذر النسخ على هذا المتصفح', true); }
      ta.remove();
    }
  }
  function renderMarks() {
    var panel = $('mu-marks-panel'); if (!panel) return;
    var marks = store('rm_mushaf_marks') || [];
    panel.textContent = '';
    panel.appendChild(h('p', { class: 'small muted', text: marks.length ? 'علاماتك المحفوظة على جهازك:' : 'لا علامات محفوظة بعد؛ حدّد آية ثم اضغط «حفظ علامة».' }));
    marks.forEach(function (m, i) {
      panel.appendChild(h('button', { class: 'btn sm gold', type: 'button',
        text: 'سورة ' + SURAHS[m.surah - 1][0] + ' · الآية ' + m.ayah,
        onclick: function () { panel.classList.remove('open'); renderSurah(m.surah, m.ayah); } }));
      panel.appendChild(h('button', { class: 'btn sm ghost', type: 'button', 'aria-label': 'حذف العلامة', text: 'حذف',
        onclick: function () { var a = store('rm_mushaf_marks') || []; a.splice(i, 1); store('rm_mushaf_marks', a); renderMarks(); } }));
    });
  }
  var settingsBtn = $('mu-settings-btn');
  if (settingsBtn) settingsBtn.addEventListener('click', function () {
    var box = $('mu-settings'); var open = box.classList.toggle('open');
    settingsBtn.setAttribute('aria-expanded', String(open));
  });
  var marksBtn = $('mu-goto-marks');
  if (marksBtn) marksBtn.addEventListener('click', function () { renderMarks(); $('mu-marks-panel').classList.toggle('open'); });
  var fullOptOut = false, nativeFullSeen = false, autoNativeTried = false;
  function setFull(on, native) {
    document.body.classList.toggle('mu-full', on);
    document.body.classList.remove('mu-controls'); // الأزرار مخفية أثناء القراءة؛ الزر الصغير على اليمين يستدعيها
    syncMuToolsToggle();
    var ex = $('mu-exit-full'); if (ex) ex.hidden = !on; // لا يظهر زر الإنهاء في العرض العادي
    if (!on) document.body.classList.remove('mu-panel-open');
    var textBox = $('mu-text');
    if (on && textBox) { textBox.scrollLeft = 0; }
    if (on) { var ps0 = $('mu-print-scroll'); if (ps0) { ps0.scrollTop = 0; ps0.scrollLeft = 0; }
      try { window.scrollTo(0, 0); } catch (e) {} }
    var card = $('mu-card');
    try {
      if (on && native !== false && card && card.requestFullscreen && !document.fullscreenElement) {
        var r = card.requestFullscreen();
        if (r && r.catch) r.catch(function () { /* يبقى ملء الشاشة داخل الصفحة بديلاً */ });
      } else if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    } catch (e) { /* يبقى ملء الشاشة داخل الصفحة بديلاً */ }
  }
  function enterAutoFull(native) { if (!fullOptOut) setFull(true, native); }
  // ملء الشاشة تبديل حقيقي له أثر ظاهر: دخول/خروج، وبديل داخل الصفحة
  // عند غياب دعم المتصفح حتى لا يكون الزر بلا أثر 1.5.82
  function toggleNativeFull() {
    fullOptOut = false; autoNativeTried = true;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    document.body.classList.add('mu-full');
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      try {
        var r = req.call(el);
        if (r && r.catch) r.catch(function () { immersiveFallback(); });
        return;
      } catch (e) { /* بديل داخل الصفحة */ }
    }
    immersiveFallback();
  }
  function immersiveFallback() {
    var on = document.body.classList.toggle('mu-immersive');
    toast(on ? 'ملء الشاشة داخل الصفحة: أخفينا الأشرطة، والزر الصغير يستدعي الأدوات'
             : 'خرجت من ملء الشاشة داخل الصفحة');
  }
  ['mu-full-enter', 'mu-print-full'].forEach(function (id) {
    var b = $(id); if (b) b.addEventListener('click', toggleNativeFull);
  });
  var fullBtn = $('mu-full-btn');
  if (fullBtn) fullBtn.addEventListener('click', function () { fullOptOut = false; autoNativeTried = true; setFull(true, true); });
  var exitBtn = $('mu-exit-full');
  if (exitBtn) exitBtn.addEventListener('click', function () { fullOptOut = true; document.body.classList.remove('mu-immersive'); setFull(false); });
  var panelClose = $('mu-panel-close');
  if (panelClose) panelClose.addEventListener('click', function () { document.body.classList.remove('mu-panel-open'); });
  // إخفاء كل الأزرار أثناء القراءة (طلب وليد): لا يبقى ظاهراً إلا زر
  // صغير على اليمين لاستدعاء الأدوات؛ ضغطه أو نقرة على فراغ صفحة
  // المصحف أو صورتها المطبوعة تُظهر الأزرار مؤقتاً فوق الصفحة، ثم
  // تخفيها وحدها؛ ضغط آية أو كلمة يبقى للتحديد والتفسير.
  var muControlsTimer = null;
  function syncMuToolsToggle() {
    var btn = $('mu-tools-toggle'); if (!btn) return;
    var open = document.body.classList.contains('mu-controls');
    var label = open ? 'إخفاء الأدوات' : 'استدعاء الأدوات';
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', label);
    btn.title = label;
    var icon = btn.querySelector('span'); if (icon) icon.textContent = open ? '×' : '⚙';
  }
  function hideMuControlsLater() {
    if (muControlsTimer) clearTimeout(muControlsTimer);
    muControlsTimer = setTimeout(function () {
      var st = $('mu-settings'), mk = $('mu-marks-panel');
      if (document.body.classList.contains('mu-panel-open') || (st && st.classList.contains('open')) || (mk && mk.classList.contains('open'))) { hideMuControlsLater(); return; }
      setMuControls(false);
    }, 5000);
  }
  function setMuControls(show) {
    document.body.classList.toggle('mu-controls', show);
    syncMuToolsToggle();
    if (show) hideMuControlsLater();
    else if (muControlsTimer) clearTimeout(muControlsTimer);
  }
  function toggleMuControls() {
    if (!document.body.classList.contains('mu-full')) return;
    setMuControls(!document.body.classList.contains('mu-controls'));
  }
  var muToolsToggle = $('mu-tools-toggle');
  if (muToolsToggle) muToolsToggle.addEventListener('click', function (e) {
    e.stopPropagation();
    toggleMuControls();
  });
  syncMuToolsToggle();
  ['mu-text', 'mu-print-scroll'].forEach(function (id) {
    var el = $(id); if (!el) return;
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('.ayah,.mu-word,.ayah-num,button,a,select,input,textarea')) return;
      toggleMuControls();
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('mu-controls')) setMuControls(false);
  });
  document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) { nativeFullSeen = true; document.body.classList.add('mu-full'); }
    else if (nativeFullSeen) { nativeFullSeen = false; fullOptOut = true; document.body.classList.remove('mu-full', 'mu-panel-open', 'mu-controls'); syncMuToolsToggle(); }
  });
  // ملء الشاشة تلقائياً عند قراءة القرآن: داخل الصفحة فوراً، والحقيقي عند أول لمسة قراءة
  // لأن المتصفحات تمنع ملء الشاشة الحقيقي بلا تفاعل من القارئ.
  enterAutoFull(false);
  var muCard = $('mu-card');
  if (muCard) {
    var tryNativeAuto = function (e) {
      if (autoNativeTried || fullOptOut || document.fullscreenElement) return;
      if (!e.target || !e.target.closest || !e.target.closest('#mu-text,.mu-page-nav,.mu-bottombar,#mu-tools-toggle')) return;
      autoNativeTried = true;
      enterAutoFull(true);
    };
    muCard.addEventListener('pointerdown', tryNativeAuto, true);
    muCard.addEventListener('keydown', tryNativeAuto, true);
  }
  var fu2 = $('mu-font-up2'); if (fu2) fu2.addEventListener('click', function () { $('mu-font-up').click(); });
  var fd2 = $('mu-font-down2'); if (fd2) fd2.addEventListener('click', function () { $('mu-font-down').click(); });
  document.querySelectorAll('[data-mu-tool]').forEach(function (b) {
    b.addEventListener('click', function () {
      var tool = b.getAttribute('data-mu-tool'), c = curAyah();
      if (tool === 'tafsir' || tool === 'meanings' || tool === 'irab') {
        if (!selection) select({ type: 'ayah', surah: c.surah, ayah: c.ayah, text: c.text });
        activeTab = tool; renderTab();
        if (document.body.classList.contains('mu-full')) document.body.classList.add('mu-panel-open');
        toast(tool === 'tafsir' ? 'التفسير في اللوحة' : tool === 'meanings' ? 'معنى الآية في اللوحة' : 'الإعراب في اللوحة');
      } else if (tool === 'copy') copyText(ayahText(c));
      else if (tool === 'share') {
        var t = ayahText(c);
        if (navigator.share) navigator.share({ title: 'إرث المسلم', text: t }).catch(function () {});
        else copyText(t);
      } else if (tool === 'mark') {
        var marks = store('rm_mushaf_marks') || [];
        if (!marks.some(function (m) { return m.surah === c.surah && m.ayah === c.ayah; })) marks.push({ surah: c.surah, ayah: c.ayah });
        store('rm_mushaf_marks', marks);
        mark = { surah: c.surah, ayah: c.ayah }; store('rm_mushaf_mark', mark);
        toast('حُفظت العلامة: سورة ' + SURAHS[c.surah - 1][0] + '، الآية ' + c.ayah);
      } else if (tool === 'listen') {
        if (riwaya === 'warsh') { toast('التلاوة الصوتية عندنا برواية حفص وترقيمها؛ ارجع إلى حفص من الضبط للاستماع', true); return; }
        var audio = $('mu-audio'); if (!audio) return;
        if (!audio.paused && audio.dataset.ayah === c.surah + ':' + c.ayah) { audio.pause(); toast('توقفت التلاوة'); return; }
        var global = c.ayah;
        for (var i = 0; i < c.surah - 1; i++) global += SURAHS[i][1];
        audio.src = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + global + '.mp3';
        audio.dataset.ayah = c.surah + ':' + c.ayah;
        var pr = audio.play();
        if (pr && pr.catch) pr.catch(function () { toast('تعذر تشغيل التلاوة؛ تحتاج اتصالاً بالإنترنت', true); });
        toast('تلاوة سورة ' + SURAHS[c.surah - 1][0] + '، الآية ' + c.ayah);
      }
    });
  });

  // تبديل الرواية وتلوين التجويد
  function parseQuranText(txt) {
    var data = {};
    txt.split('\n').forEach(function (line) {
      var m = line.match(/^(\d+)\|(\d+)\|(.+)$/);
      if (!m) return;
      data[Number(m[1])] = data[Number(m[1])] || [];
      data[Number(m[1])][Number(m[2]) - 1] = m[3].trim();
    });
    return data;
  }
  function syncRiwayaButtons() {
    var hb = $('mu-riwaya-hafs'), wb = $('mu-riwaya-warsh'), tb = $('mu-tajweed-color');
    if (hb) { hb.setAttribute('aria-pressed', String(riwaya === 'hafs')); hb.className = 'btn ' + (riwaya === 'hafs' ? 'gold' : 'ghost'); }
    if (wb) { wb.setAttribute('aria-pressed', String(riwaya === 'warsh')); wb.className = 'btn ' + (riwaya === 'warsh' ? 'gold' : 'ghost'); }
    if (tb) { tb.setAttribute('aria-pressed', String(tajweedColor)); tb.className = 'btn ' + (tajweedColor ? 'gold' : 'ghost'); }
    var legend = $('mu-tajweed-legend');
    if (legend) legend.hidden = !(tajweedColor && riwaya === 'hafs');
    var noteEl = $('mu-riwaya-note');
    if (noteEl) noteEl.textContent = riwaya === 'warsh'
      ? 'الرواية الحالية: ورش عن نافع. ترقيم آياتها يختلف عن حفص، فالتفسير والمعاني والإعراب والاستماع وتلوين التجويد تعمل في حفص.'
      : 'الرواية الحالية: حفص عن عاصم. تلوين التجويد متاح في رواية حفص.';
  }
  var riwayaRequest = 0;
  function setRiwaya(next) {
    var req = ++riwayaRequest;
    if (next === riwaya) return;
    if (next === 'warsh' && printMode) setMushafMode('auto'); // صفحات المدينة المطبوعة برواية حفص
    var apply = function () {
      riwaya = next;
      bySurah = next === 'warsh' ? warshBySurah : hafsBySurah;
      selection = null; $('mu-sel-label').textContent = selLabel();
      refreshSurahOptions(); syncRiwayaButtons();
      renderSurah(curSurah); renderTab();
      toast(next === 'warsh' ? 'رواية ورش عن نافع' : 'رواية حفص عن عاصم');
    };
    if (next === 'warsh' && !warshBySurah) {
      toast('جارٍ جلب نص رواية ورش…');
      fetch('/assets/quran-warsh.txt').then(function (r) {
        if (!r.ok) throw new Error('warsh');
        return r.text();
      }).then(function (txt) {
        warshBySurah = parseQuranText(txt);
        var total = Object.keys(warshBySurah).reduce(function (a, k) { return a + warshBySurah[k].filter(Boolean).length; }, 0);
        if (total < 6000) throw new Error('incomplete');
        warshCounts = [];
        for (var i = 1; i <= 114; i++) warshCounts.push((warshBySurah[i] || []).filter(Boolean).length);
        if (req === riwayaRequest) apply(); // لا نطبّق ورش إن كان آخر اختيار حفص أثناء الجلب
      }).catch(function () { toast('تعذر جلب نص رواية ورش الآن', true); });
    } else apply();
  }
  var rhBtn = $('mu-riwaya-hafs'); if (rhBtn) rhBtn.addEventListener('click', function () { setRiwaya('hafs'); });
  var rwBtn = $('mu-riwaya-warsh'); if (rwBtn) rwBtn.addEventListener('click', function () { setRiwaya('warsh'); });
  var tjBtn = $('mu-tajweed-color');
  if (tjBtn) tjBtn.addEventListener('click', function () {
    if (riwaya === 'warsh') { toast('تلوين التجويد عندنا لحفص فقط؛ ارجع إلى حفص من الضبط', true); return; }
    tajweedColor = !tajweedColor;
    if (tajweedColor && !window.RMTajweed) {
      toast('جارٍ جلب بيانات تلوين التجويد…');
      loadTajweedData().then(function () { syncRiwayaButtons(); renderPage(0); })
        .catch(function () { tajweedColor = false; syncRiwayaButtons(); toast('تعذر جلب بيانات التلوين الآن', true); });
    }
    syncRiwayaButtons(); renderPage(0);
  });
  syncRiwayaButtons();

  $('mu-sel-label').textContent = selLabel();
  sel.value = String(curSurah);
  if (printMode) { document.body.classList.add('mushaf-print'); syncModeButtons(); renderPrintPage(printPage); }
  fetch('/assets/quran-tanzil.txt').then(function (r) {
    if (!r.ok) throw new Error('missing');
    return r.text();
  }).then(function (txt) {
    var data = {};
    txt.split('\n').forEach(function (line) {
      var m = line.match(/^(\d+)\|(\d+)\|(.+)$/);
      if (!m) return;
      data[Number(m[1])] = data[Number(m[1])] || [];
      data[Number(m[1])][Number(m[2]) - 1] = m[3].trim();
    });
    var total = Object.keys(data).reduce(function (a, k) { return a + data[k].filter(Boolean).length; }, 0);
    if (total < 6000) throw new Error('incomplete');
    bySurah = data; hafsBySurah = data;
    $('mu-status').textContent = '';
    if (printMode) renderPrintPage(printPage);
    else if (savedPage && savedPage.surah === curSurah && typeof savedPage.page === 'number') renderSurah(curSurah, savedPage.ayah, savedPage.page);
    else renderSurah(curSurah, mark.ayah > 1 ? mark.ayah : null);
    renderTab();
  }).catch(function () { missingNote(); renderTab(); });

  window.RMMushaf140 = { setMode: setMushafMode, renderPrintPage: renderPrintPage, pageForAyah: pageForAyah, printPageStart: printPageStart, printPageEnd: printPageEnd, printPageUrls: printPageUrls, PAGE_STARTS: PAGE_STARTS, getPrintPage: function () { return printPage; }, isPrintMode: function () { return printMode; }, setRiwaya: setRiwaya, coloredWord: coloredWord, TJ_CLASS: TJ_CLASS, setFull: setFull, goPage: goPage, juzHizb: juzHizb, tajweedFind: tajweedFind, norm: norm, GHARIB: GHARIB, IRAB: IRAB, ASBAB: ASBAB, TAFSIR_BRIEF: TAFSIR_BRIEF, fetchTafsirSurah: fetchTafsirSurah };
})();

// 1.5.79 زر رجوع واضح من المصحف المطبوع إلى القرآن آلي
(function(){var b=document.getElementById('mu-print-back');if(!b)return;b.addEventListener('click',function(){var a=document.getElementById('mu-mode-auto');if(a)a.click();var t=document.getElementById('mu-text');if(t)t.focus&&t.focus();window.scrollTo({top:0,behavior:'smooth'});});})();

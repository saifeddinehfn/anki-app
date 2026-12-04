/**
 * Original lessons written for Learn French, December 2026.
 * Levels are editorial learning guides, not validated CEFR assessments.
 * Every passage is fictional; the situations illustrate ordinary language use.
 */

const makeLesson = (lesson) => ({
  ...lesson,
  passage: lesson.passage.map(([fr, ar]) => ({ fr, ar })),
  chunks: lesson.chunks.map(([fr, ar, noteAr]) => ({ fr, ar, noteAr })),
});

export const LESSONS = [
  {
    id: 'a1-cafe', level: 'A1', title: 'Un café, s’il vous plaît', topic: 'Au café',
    summaryAr: 'اطلب مشروبًا، واسأل عن السعر، وأنهِ الحديث بأدب.',
    passage: [
      ['Ce matin, Lina entre dans un café.', 'هذا الصباح، تدخل لينا مقهى.'],
      ['Elle dit : « Bonjour ! Un café, s’il vous plaît. »', 'تقول: «صباح الخير! قهوة من فضلك.»'],
      ['Le serveur demande : « Sur place ou à emporter ? »', 'يسأل النادل: «هنا أم لتأخذيها معك؟»'],
      ['« Sur place. Et un verre d’eau, s’il vous plaît. »', '«هنا. وكأس ماء من فضلك.»'],
      ['Le café coûte deux euros. Lina paie par carte.', 'ثمن القهوة يوروان. تدفع لينا بالبطاقة.'],
      ['« Merci, bonne journée ! » dit-elle au serveur.', 'تقول للنادل: «شكرًا، أتمنى لك يومًا طيبًا!»'],
    ],
    questions: [
      { prompt: 'Où est Lina ?', options: ['Dans un café.', 'À la gare.', 'Chez elle.'], answerIndex: 0, explanationAr: 'تذكر الجملة الأولى أنها تدخل مقهى.' },
      { prompt: 'Lina boit son café…', options: ['dans le train.', 'sur place.', 'au travail.'], answerIndex: 1, explanationAr: 'تختار «sur place»، أي تشربه داخل المقهى.' },
    ],
    chunks: [
      ['Un café, s’il vous plaît.', 'قهوة من فضلك.', 'احفظ الاسم مع أداته: un café، une boisson، de l’eau. ثم بدّل الطلب.'],
      ['Sur place ou à emporter ?', 'هنا أم للأخذ معك؟', 'تعبير شائع في المقاهي والمطاعم. صِل «à emporter» بإيقاع واحد.'],
      ['Bonne journée !', 'أتمنى لك يومًا طيبًا!', 'تقال عند الوداع خلال النهار.'],
    ],
    retell: { prompt: 'Raconte la visite de Lina au café en trois phrases.', scaffold: ['Lina entre…', 'Elle demande…', 'Elle paie…'], challenge: 'Tu es au café. Commande une autre boisson sans lire le modèle.' },
    thinkingPrompt: 'Qu’est-ce que tu commandes au café ? Dis une phrase en français.',
  },
  {
    id: 'a1-mediatheque', level: 'A1', title: 'C’est à droite', topic: 'Dans le quartier',
    summaryAr: 'اسأل عن الطريق وافهم تعليمات قصيرة للوصول إلى مكان.',
    passage: [
      ['Adam cherche la médiathèque du quartier.', 'يبحث آدم عن مكتبة الحي التي تضم كتبًا ووسائط أخرى.'],
      ['Il demande à une passante : « Excusez-moi, la médiathèque, c’est où ? »', 'يسأل إحدى المارّات: «عذرًا، أين المكتبة؟»'],
      ['« Allez tout droit. Puis tournez à droite. »', '«اذهب مباشرة، ثم انعطف يمينًا.»'],
      ['« C’est à côté de la boulangerie ? » demande Adam.', 'يسأل آدم: «هل هي بجوار المخبز؟»'],
      ['« Oui, juste à côté. Elle ouvre à dix heures. »', '«نعم، بجواره تمامًا. تفتح في العاشرة.»'],
      ['Adam remercie la passante et continue à pied.', 'يشكر آدم المرأة ويواصل سيره.' ],
    ],
    questions: [
      { prompt: 'Après être allé tout droit, Adam doit tourner…', options: ['à gauche.', 'à droite.', 'deux fois.'], answerIndex: 1, explanationAr: 'التعليمة هي «Puis tournez à droite». أي انعطف بعد ذلك يمينًا.' },
      { prompt: 'La médiathèque est…', options: ['dans la gare.', 'loin du quartier.', 'à côté de la boulangerie.'], answerIndex: 2, explanationAr: '«À côté de» تعني «بجوار».' },
    ],
    chunks: [
      ['Excusez-moi, c’est où ?', 'عذرًا، أين هو؟', 'اذكر اسم المكان قبل «c’est où» عندما تحتاج إلى توضيح.'],
      ['Allez tout droit.', 'اذهب مباشرة.', '«Tout droit» تعني إلى الأمام، أما «à droite» فتعني إلى اليمين.'],
      ['C’est juste à côté.', 'إنه بجواره تمامًا.', 'كلمة «juste» هنا تؤكد قرب المكان.'],
    ],
    retell: { prompt: 'Explique le chemin de la médiathèque.', scaffold: ['Allez…', 'Puis…', 'C’est à côté de…'], challenge: 'Imagine un autre lieu dans ton quartier et indique le chemin en deux étapes.' },
    thinkingPrompt: 'Qu’est-ce qu’il y a à côté de chez toi ?',
  },
  {
    id: 'a1-journee', level: 'A1', title: 'Ma journée commence', topic: 'Le quotidien',
    summaryAr: 'تحدث عن روتينك اليومي وأوقات العمل والراحة.',
    passage: [
      ['Je m’appelle Samir. Je travaille chez moi le lundi.', 'اسمي سمير. أعمل في المنزل يوم الاثنين.'],
      ['Je me lève à sept heures et je prends mon petit déjeuner.', 'أستيقظ في السابعة وأتناول فطوري.'],
      ['À neuf heures, j’allume mon ordinateur.', 'في التاسعة أشغّل حاسوبي.'],
      ['À midi, je fais une pause et je prépare le déjeuner.', 'عند الظهر آخذ استراحة وأعدّ الغداء.'],
      ['Je termine à dix-sept heures. Ensuite, je marche un peu.', 'أنتهي في الخامسة مساءً. ثم أمشي قليلًا.'],
      ['Le soir, je lis quelques pages avant de dormir.', 'في المساء أقرأ بضع صفحات قبل النوم.'],
    ],
    questions: [
      { prompt: 'Le lundi, Samir travaille…', options: ['chez lui.', 'dans un café.', 'dans un magasin.'], answerIndex: 0, explanationAr: '«Chez moi» على لسان سمير تعني «في منزلي».' },
      { prompt: 'Que fait-il après le travail ?', options: ['Il prend son petit déjeuner.', 'Il marche un peu.', 'Il allume son ordinateur.'], answerIndex: 1, explanationAr: 'بعد انتهاء العمل تأتي «Ensuite, je marche un peu».' },
    ],
    chunks: [
      ['Je me lève à sept heures.', 'أستيقظ في السابعة.', 'احفظ «je me lève» كوحدة؛ الفعل هنا ضميري.'],
      ['Je fais une pause.', 'آخذ استراحة.', 'الفرنسية تستخدم «faire une pause» لهذا المعنى.'],
      ['Avant de dormir.', 'قبل النوم.', 'بعد «avant de» نستخدم مصدر الفعل: dormir، partir، manger.'],
    ],
    retell: { prompt: 'Présente la journée de Samir.', scaffold: ['Le matin, il…', 'À midi, il…', 'Le soir, il…'], challenge: 'Décris ta propre journée avec trois heures différentes.' },
    thinkingPrompt: 'Que fais-tu le matin avant de commencer à travailler ou à étudier ?',
  },
  {
    id: 'a1-marche', level: 'A1', title: 'Au marché du samedi', topic: 'Les courses',
    summaryAr: 'اطلب كميات بسيطة من الطعام واستخدم عبارات التسوق.',
    passage: [
      ['Le samedi, Nora fait les courses au marché.', 'يوم السبت تشتري نورا حاجياتها من السوق.'],
      ['Elle demande : « Un kilo de tomates, s’il vous plaît. »', 'تطلب: «كيلوغرامًا من الطماطم من فضلك.»'],
      ['Le vendeur lui montre aussi des pommes.', 'يريها البائع تفاحًا أيضًا.'],
      ['« Elles sont bonnes ? » — « Oui, vous voulez goûter ? »', '«هل هي لذيذة؟» — «نعم، هل تريدين أن تتذوقي؟»'],
      ['Nora prend quatre pommes. Elle a déjà un sac.', 'تأخذ نورا أربع تفاحات. لديها كيس بالفعل.'],
      ['« C’est tout, merci. Je vous dois combien ? »', '«هذا كل شيء، شكرًا. كم أدفع لك؟»'],
    ],
    questions: [
      { prompt: 'Combien de pommes prend Nora ?', options: ['Deux.', 'Un kilo.', 'Quatre.'], answerIndex: 2, explanationAr: 'تشتري أربع تفاحات. الكيلوغرام في النص يخص الطماطم.' },
      { prompt: 'Nora a besoin d’un sac ?', options: ['Non, elle en a déjà un.', 'Oui, elle n’a pas de sac.', 'Le texte dit qu’elle veut deux sacs.'], answerIndex: 0, explanationAr: '«Elle a déjà un sac» تعني أن لديها كيسًا بالفعل.' },
    ],
    chunks: [
      ['Un kilo de tomates.', 'كيلوغرام من الطماطم.', 'بعد الكمية نستعمل «de» هنا: un kilo de، un litre de.'],
      ['C’est tout, merci.', 'هذا كل شيء، شكرًا.', 'عبارة مفيدة لإنهاء الطلب بأدب.'],
      ['Je vous dois combien ?', 'كم أدفع لك؟', 'تعبير طبيعي للسؤال عن المبلغ المستحق.'],
    ],
    retell: { prompt: 'Dis ce que Nora achète au marché.', scaffold: ['Elle va…', 'Elle prend…', 'Elle demande…'], challenge: 'Fais une petite liste de courses puis commande deux produits à voix haute.' },
    thinkingPrompt: 'Quels fruits aimes-tu ? Et quels légumes achètes-tu souvent ?',
  },
  {
    id: 'a1-promenade', level: 'A1', title: 'On se retrouve au parc ?', topic: 'Les invitations',
    summaryAr: 'اقترح لقاءً وحدّد وقته ومكانه.',
    passage: [
      ['Inès envoie un message à son ami Hugo.', 'ترسل إيناس رسالة إلى صديقها هوغو.'],
      ['« Tu es libre cet après-midi ? On va au parc ? »', '«هل أنت متفرغ بعد ظهر اليوم؟ هل نذهب إلى الحديقة؟»'],
      ['Hugo répond : « Oui, mais pas avant trois heures. »', 'يرد هوغو: «نعم، ولكن ليس قبل الثالثة.»'],
      ['« D’accord. On se retrouve à trois heures et demie ? »', '«حسنًا. هل نلتقي في الثالثة والنصف؟»'],
      ['Ils choisissent l’entrée du parc, près de l’arrêt de bus.', 'يختاران مدخل الحديقة قرب موقف الحافلة.'],
      ['« Parfait, à tout à l’heure ! » écrit Hugo.', 'يكتب هوغو: «ممتاز، أراك بعد قليل!»'],
    ],
    questions: [
      { prompt: 'À quelle heure est le rendez-vous ?', options: ['À deux heures.', 'À trois heures et demie.', 'À midi.'], answerIndex: 1, explanationAr: 'الاقتراح الذي وافقا عليه هو الثالثة والنصف، وليس الثالثة.' },
      { prompt: 'Où vont-ils se retrouver ?', options: ['Chez Hugo.', 'Dans le bus.', 'À l’entrée du parc.'], answerIndex: 2, explanationAr: 'يختاران مدخل الحديقة، وهو قرب موقف الحافلة.' },
    ],
    chunks: [
      ['Tu es libre cet après-midi ?', 'هل أنت متفرغ بعد ظهر اليوم؟', 'يمكن تبديل الوقت: ce soir، demain، samedi.'],
      ['On se retrouve à trois heures ?', 'هل نلتقي في الثالثة؟', '«On» شائع في الحديث اليومي بمعنى «نحن».'],
      ['À tout à l’heure !', 'أراك بعد قليل!', 'تقال عادة عندما تتوقع لقاء الشخص لاحقًا في اليوم نفسه.'],
    ],
    retell: { prompt: 'Résume les messages entre Inès et Hugo.', scaffold: ['Inès propose…', 'Hugo est libre…', 'Ils se retrouvent…'], challenge: 'Invite un ami. Propose une heure puis une autre heure.' },
    thinkingPrompt: 'Où aimerais-tu retrouver un ami ce week-end ?',
  },
  {
    id: 'a2-retard', level: 'A2', title: 'Mon train a du retard', topic: 'Les transports',
    summaryAr: 'اشرح سبب التأخر، وأخبر الشخص الآخر بالوقت المتوقع لوصولك.',
    passage: [
      ['Ce matin, Mehdi est parti tôt pour prendre son train.', 'خرج مهدي مبكرًا هذا الصباح ليلحق بقطاره.'],
      ['À la gare, un message annonce vingt minutes de retard.', 'في المحطة يعلن إشعار أن القطار متأخر عشرين دقيقة.'],
      ['Il appelle sa collègue : « Je vais arriver en retard à la réunion. »', 'يتصل بزميلته: «سأتأخر عن الاجتماع.»'],
      ['Elle lui répond : « Pas de souci. On peut commencer sans toi. »', 'تجيبه: «لا مشكلة. يمكننا أن نبدأ من دونك.»'],
      ['Mehdi demande : « Tu peux m’envoyer les premières notes ? »', 'يسأل مهدي: «هل يمكنك إرسال الملاحظات الأولى إليّ؟»'],
      ['Quand le train arrive, il lui écrit : « Je suis dans le train. À tout à l’heure ! »', 'عندما يصل القطار يكتب لها: «أنا في القطار. أراك بعد قليل!»'],
    ],
    questions: [
      { prompt: 'Pourquoi Mehdi sera-t-il en retard ?', options: ['Il est parti trop tard.', 'Son train est en retard.', 'Il a oublié la réunion.'], answerIndex: 1, explanationAr: 'خرج مبكرًا، لكن القطار تأخر. هذه المعلومة تمنع الخلط بين السببين.' },
      { prompt: 'Que fera sa collègue ?', options: ['Elle commencera la réunion sans lui.', 'Elle annulera toute la journée.', 'Elle viendra le chercher à la gare.'], answerIndex: 0, explanationAr: 'تقترح أن يبدأ الاجتماع من دونه؛ لم تقل إنها ستلغيه.' },
    ],
    chunks: [
      ['Je vais arriver en retard.', 'سأتأخر في الوصول.', 'المستقبل القريب: aller ثم مصدر. قارن «je vais partir» بـ «je suis parti» في الماضي.'],
      ['Pas de souci.', 'لا مشكلة.', 'تعبير شائع في الحديث؛ «pas de problème» بديل مناسب.'],
      ['On peut commencer sans toi.', 'يمكننا أن نبدأ من دونك.', '«Sans» تعني «من دون»: sans moi، sans toi، sans lui.'],
    ],
    retell: { prompt: 'Explique ce qui arrive à Mehdi et ce qu’il fait.', scaffold: ['Il est parti…', 'Mais son train…', 'Alors il…'], challenge: 'Préviens quelqu’un de ton retard en vingt secondes. Utilise «je suis parti(e)» puis «je vais arriver».' },
    thinkingPrompt: 'Que fais-tu quand tu dois attendre un bus ou un train ?',
  },
  {
    id: 'a2-colis', level: 'A2', title: 'Un colis chez ma voisine', topic: 'Le voisinage',
    summaryAr: 'افهم رسالة قصيرة واتفق على موعد لاستلام طرد.',
    passage: [
      ['En rentrant du travail, Sarah trouve un mot dans sa boîte aux lettres.', 'عند عودتها من العمل تجد سارة رسالة قصيرة في صندوق بريدها.'],
      ['Sa voisine a reçu un colis pour elle pendant son absence.', 'استلمت جارتها طردًا نيابةً عنها أثناء غيابها.'],
      ['Le mot dit : « Je suis chez moi après dix-neuf heures. »', 'تقول الرسالة: «أكون في المنزل بعد السابعة مساءً.»'],
      ['Sarah lui envoie un message : « Est-ce que je peux passer vers vingt heures ? »', 'ترسل لها سارة: «هل يمكنني المرور قرابة الثامنة مساءً؟»'],
      ['« Bien sûr. Sonnez à la porte, je vous ouvrirai. »', '«بالطبع. اقرعي الجرس وسأفتح لك.»'],
      ['Le soir, Sarah récupère son colis et remercie sa voisine pour son aide.', 'في المساء تستلم سارة طردها وتشكر جارتها على مساعدتها.'],
    ],
    questions: [
      { prompt: 'Où est le colis de Sarah ?', options: ['Au bureau.', 'Chez sa voisine.', 'Dans le train.'], answerIndex: 1, explanationAr: 'استلمت الجارة الطرد أثناء غياب سارة.' },
      { prompt: 'Pourquoi Sarah propose-t-elle vingt heures ?', options: ['Sa voisine sera chez elle.', 'La poste ouvre à cette heure.', 'Elle doit partir avant dix-neuf heures.'], answerIndex: 0, explanationAr: 'الجارة قالت إنها ستكون في المنزل بعد السابعة، ولذلك الثامنة وقت مناسب.' },
    ],
    chunks: [
      ['Pendant mon absence.', 'أثناء غيابي.', 'تعبير مفيد لشرح ما حدث عندما لم تكن موجودًا.'],
      ['Je peux passer vers vingt heures ?', 'هل يمكنني المرور قرابة الثامنة مساءً؟', '«Vers» قبل الوقت تعني «حوالي»، وليس موعدًا دقيقًا تمامًا.'],
      ['Merci pour votre aide.', 'شكرًا على مساعدتك.', 'في الفرنسية: merci pour + اسم. ولتجنب تكرار «à la voisine»، قل «Sarah lui écrit».'],
    ],
    retell: { prompt: 'Raconte comment Sarah récupère son colis.', scaffold: ['En rentrant, elle…', 'Sa voisine a…', 'Le soir, Sarah…'], challenge: 'Demande à un voisin quand tu peux venir chercher quelque chose.' },
    thinkingPrompt: 'Quels petits services les voisins peuvent-ils se rendre ?',
  },
  {
    id: 'a2-logement', level: 'A2', title: 'Deux appartements à visiter', topic: 'Le logement',
    summaryAr: 'قارن خيارين للسكن واسأل عما يشمله السعر.',
    passage: [
      ['Yanis cherche un appartement près de son nouveau travail.', 'يبحث يانيس عن شقة قرب عمله الجديد.'],
      ['Le premier est petit, mais il est à dix minutes à pied du bureau.', 'الشقة الأولى صغيرة، لكنها تبعد عشر دقائق مشيًا عن المكتب.'],
      ['Le deuxième est plus grand et moins cher, mais il est loin du centre.', 'الشقة الثانية أكبر وأقل ثمنًا، لكنها بعيدة عن وسط المدينة.'],
      ['Yanis demande : « Le chauffage est compris dans les charges ? »', 'يسأل يانيس: «هل التدفئة مشمولة في المصاريف الإضافية؟»'],
      ['Pour le premier appartement, la réponse est oui. Pour le deuxième, il faut payer le chauffage en plus.', 'بالنسبة إلى الأولى، الإجابة نعم. أما الثانية فتتطلب دفع التدفئة بشكل إضافي.'],
      ['Avant de choisir, Yanis veut calculer le coût total et le temps de trajet.', 'قبل أن يختار، يريد يانيس حساب التكلفة الإجمالية ووقت التنقل.'],
    ],
    questions: [
      { prompt: 'Quel est l’avantage du premier appartement ?', options: ['Il est le plus grand.', 'Il est près du travail.', 'Il est loin du centre.'], answerIndex: 1, explanationAr: 'يقع على بعد عشر دقائق سيرًا من المكتب.' },
      { prompt: 'Yanis a déjà choisi ?', options: ['Oui, il a choisi le deuxième.', 'Oui, il a choisi le premier.', 'Non, il veut encore comparer.'], answerIndex: 2, explanationAr: 'يريد مقارنة الكلفة الكاملة ووقت التنقل قبل الاختيار.' },
    ],
    chunks: [
      ['C’est compris dans les charges ?', 'هل هذا مشمول في المصاريف الإضافية؟', '«Les charges» في سياق السكن هي مصاريف إلى جانب الإيجار، ويجب السؤال عما تشمل.'],
      ['Il faut payer en plus.', 'يجب دفع مبلغ إضافي.', '«En plus» هنا تعني إضافةً إلى السعر المذكور.'],
      ['À dix minutes à pied.', 'على بعد عشر دقائق مشيًا.', 'استبدل «à pied» بـ «en bus» أو «en voiture» حسب وسيلة النقل.'],
    ],
    retell: { prompt: 'Compare les deux appartements.', scaffold: ['Le premier est…, mais…', 'Le deuxième est…, mais…', 'Yanis veut…'], challenge: 'Explique quel appartement tu choisirais et donne deux raisons.' },
    thinkingPrompt: 'Pour toi, qu’est-ce qui est le plus important dans un logement ?',
  },
  {
    id: 'a2-rendezvous', level: 'A2', title: 'Déplacer un rendez-vous', topic: 'Les démarches',
    summaryAr: 'اطلب تغيير موعد بأدب، وأكّد التاريخ والوقت الجديدين.',
    passage: [
      ['Amel a rendez-vous chez le dentiste mardi à quinze heures.', 'لدى أمل موعد عند طبيب الأسنان يوم الثلاثاء في الثالثة بعد الظهر.'],
      ['Son responsable lui annonce une réunion importante au même moment.', 'يخبرها مسؤولها باجتماع مهم في الوقت نفسه.'],
      ['Elle appelle le cabinet : « Bonjour, je voudrais déplacer mon rendez-vous. »', 'تتصل بالعيادة: «صباح الخير، أود تغيير موعدي.»'],
      ['La secrétaire propose jeudi matin, mais Amel n’est pas disponible.', 'تقترح السكرتيرة صباح الخميس، لكن أمل غير متفرغة.'],
      ['Elles trouvent finalement un créneau vendredi à neuf heures.', 'تجدان أخيرًا موعدًا متاحًا يوم الجمعة في التاسعة.'],
      ['Amel répète la date et l’heure, puis les note dans son agenda.', 'تكرر أمل التاريخ والوقت، ثم تدوّنهما في دفتر مواعيدها.'],
    ],
    questions: [
      { prompt: 'Pourquoi Amel appelle-t-elle ?', options: ['Pour demander une facture.', 'Pour déplacer un rendez-vous.', 'Pour chercher une adresse.'], answerIndex: 1, explanationAr: 'تقول صراحة «je voudrais déplacer mon rendez-vous».' },
      { prompt: 'Quand aura lieu le nouveau rendez-vous ?', options: ['Mardi à quinze heures.', 'Jeudi matin.', 'Vendredi à neuf heures.'], answerIndex: 2, explanationAr: 'الجمعة في التاسعة هو الموعد النهائي الذي اتفقتا عليه.' },
    ],
    chunks: [
      ['Je voudrais déplacer mon rendez-vous.', 'أود تغيير موعدي.', '«Je voudrais» طلب مهذب. «Déplacer» هنا يعني نقل الموعد إلى وقت آخر.'],
      ['Je ne suis pas disponible.', 'لست متفرغًا.', 'بديل مهذب وبسيط لقول إن الوقت لا يناسبك.'],
      ['Vous avez un autre créneau ?', 'هل لديكم وقت آخر متاح؟', '«Un créneau» فترة زمنية متاحة في جدول المواعيد.'],
    ],
    retell: { prompt: 'Explique le problème d’Amel et la solution.', scaffold: ['Amel avait rendez-vous…', 'Elle ne peut pas…', 'Finalement…'], challenge: 'Joue les deux rôles : demande un autre rendez-vous et propose une heure.' },
    thinkingPrompt: 'Comment notes-tu tes rendez-vous pour ne pas les oublier ?',
  },
  {
    id: 'a2-diner', level: 'A2', title: 'Qu’est-ce que j’apporte ?', topic: 'Les amis',
    summaryAr: 'نظّم عشاءً مع أصدقاء، واسأل عن التفضيلات، واعرض المساعدة.',
    passage: [
      ['Julien invite quelques amis à dîner chez lui samedi soir.', 'يدعو جوليان بعض الأصدقاء للعشاء في منزله مساء السبت.'],
      ['Il leur écrit : « Est-ce qu’il y a quelque chose que vous ne mangez pas ? »', 'يكتب لهم: «هل يوجد شيء لا تأكلونه؟»'],
      ['Salma répond qu’elle ne mange pas de viande. Julien prévoit donc un plat de légumes.', 'ترد سلمى بأنها لا تأكل اللحم. لذلك يخطط جوليان لطبق من الخضروات.'],
      ['Elle demande : « Qu’est-ce que j’apporte ? Je peux faire un dessert. »', 'تسأل: «ماذا أحضر معي؟ يمكنني إعداد حلوى.»'],
      ['Julien accepte et précise : « Venez vers dix-neuf heures et demie. »', 'يوافق جوليان ويوضح: «تعالوا قرابة السابعة والنصف مساءً.»'],
      ['Le jour du dîner, chacun aide un peu et ils prennent le temps de discuter.', 'يوم العشاء يساعد كل شخص قليلًا، ويأخذون وقتهم في الحديث.'],
    ],
    questions: [
      { prompt: 'Pourquoi Julien prévoit-il un plat de légumes ?', options: ['Parce que Salma ne mange pas de viande.', 'Parce qu’il n’a pas de cuisine.', 'Parce que personne ne vient.'], answerIndex: 0, explanationAr: 'يختار الطبق مراعاةً لما أخبرته به سلمى.' },
      { prompt: 'Que propose Salma ?', options: ['D’apporter des chaises.', 'De faire un dessert.', 'De déplacer le dîner.'], answerIndex: 1, explanationAr: 'تقول «Je peux faire un dessert».' },
    ],
    chunks: [
      ['Qu’est-ce que j’apporte ?', 'ماذا أحضر معي؟', 'تستخدم عندما يعزمك أحد وتريد المساهمة في الوجبة.'],
      ['Je ne mange pas de viande.', 'أنا لا آكل اللحم.', 'بعد النفي تصبح «de la viande» عادةً «pas de viande».'],
      ['On prend le temps de discuter.', 'نأخذ وقتنا في الحديث.', '«Prendre le temps de» يعني إتاحة وقت كافٍ لفعل شيء.'],
    ],
    retell: { prompt: 'Raconte la préparation du dîner.', scaffold: ['Julien invite…', 'Il demande…', 'Salma propose…'], challenge: 'Invite quelqu’un à dîner et demande-lui ses préférences.' },
    thinkingPrompt: 'Quel plat aimerais-tu faire découvrir à tes amis ?',
  },
  {
    id: 'b1-facture', level: 'B1', title: 'Cette facture me surprend', topic: 'Les démarches',
    summaryAr: 'اشرح مشكلة بالتسلسل، واطلب تحققًا وتأكيدًا مكتوبًا.',
    passage: [
      ['En consultant sa facture de téléphone, Karim remarque une option payante qu’il ne se souvient pas d’avoir demandée.', 'أثناء مراجعة فاتورة الهاتف، يلاحظ كريم خدمة مدفوعة لا يتذكر أنه طلبها.'],
      ['Avant d’appeler, il prépare son numéro de client et compare la facture avec celle du mois précédent.', 'قبل الاتصال يجهّز رقم العميل ويقارن الفاتورة بفاتورة الشهر السابق.'],
      ['Il explique calmement : « Je vous appelle au sujet d’une option qui apparaît sur ma dernière facture. Pourriez-vous vérifier ? »', 'يشرح بهدوء: «أتصل بخصوص خدمة تظهر في فاتورتي الأخيرة. هل يمكنكم التحقق؟»'],
      ['La conseillère lui dit qu’un essai gratuit s’est terminé. Karim demande où cette information lui avait été communiquée.', 'تقول له الموظفة إن فترة تجربة مجانية انتهت. يسأل كريم أين أُبلغ بهذه المعلومة.'],
      ['Elle propose de supprimer l’option pour les prochains mois et de transmettre sa demande de remboursement au service concerné.', 'تقترح إلغاء الخدمة للأشهر المقبلة وإحالة طلب استرداد المبلغ إلى القسم المختص.'],
      ['Karim demande une confirmation par courriel. Le remboursement reste à examiner, mais il sait désormais quelle sera la prochaine étape.', 'يطلب كريم تأكيدًا بالبريد الإلكتروني. ما زال الاسترداد قيد الدراسة، لكنه يعرف الآن الخطوة التالية.'],
    ],
    questions: [
      { prompt: 'Que fait Karim avant d’appeler ?', options: ['Il compare deux factures.', 'Il accepte l’option.', 'Il change immédiatement d’opérateur.'], answerIndex: 0, explanationAr: 'يجهز بياناته ويقارن الفاتورتين حتى يشرح المشكلة بدقة.' },
      { prompt: 'Le remboursement est-il confirmé ?', options: ['Oui, il a déjà reçu l’argent.', 'Non, sa demande doit encore être examinée.', 'Oui, la conseillère le garantit.'], answerIndex: 1, explanationAr: 'إحالة الطلب لا تعني الموافقة عليه؛ النص يقول إنه لا يزال قيد الدراسة.' },
    ],
    chunks: [
      ['Je vous appelle au sujet de…', 'أتصل بكم بخصوص…', 'افتتاح واضح ومهذب لمكالمة إدارية.'],
      ['Je ne me souviens pas d’avoir demandé cette option.', 'لا أتذكر أنني طلبت هذه الخدمة.', '«Se souvenir de» يتبعها اسم أو مصدر، وهنا مصدر ماضٍ.'],
      ['Pourriez-vous me le confirmer par courriel ?', 'هل يمكنكم تأكيد ذلك لي بالبريد الإلكتروني؟', 'طلب توثيق بأدب؛ «le» يعود على الأمر المراد تأكيده.'],
    ],
    retell: { prompt: 'Résume le problème, la réponse obtenue et ce qui reste à faire.', scaffold: ['Karim a remarqué…', 'La conseillère lui a expliqué que…', 'Ce qui reste à vérifier, c’est…'], challenge: 'Explique une erreur de facturation imaginaire sans accuser ton interlocuteur.' },
    thinkingPrompt: 'Quelles informations prépares-tu avant un appel à un service client ?',
  },
  {
    id: 'b1-premierjour', level: 'B1', title: 'Oser poser une question', topic: 'Le travail',
    summaryAr: 'اطلب توضيحًا في العمل وتأكد من أنك فهمت المطلوب.',
    passage: [
      ['C’est le premier jour de Leïla dans une petite entreprise. Elle connaît son métier, mais pas encore les habitudes de l’équipe.', 'إنه أول يوم لليلى في شركة صغيرة. تعرف مهنتها، لكنها لم تتعرف بعد على عادات الفريق.'],
      ['Son collègue lui montre un dossier et lui demande de le mettre à jour avant la fin de la journée.', 'يريها زميلها ملفًا ويطلب منها تحديثه قبل نهاية اليوم.'],
      ['Leïla hésite à poser des questions : elle a peur de donner l’impression de ne pas savoir travailler.', 'تتردد ليلى في طرح الأسئلة، إذ تخشى أن تعطي انطباعًا بأنها لا تعرف كيف تعمل.'],
      ['Finalement, elle dit : « Si j’ai bien compris, je dois modifier les dates, mais garder les anciens commentaires ? »', 'تقول أخيرًا: «إذا فهمت جيدًا، عليّ تعديل التواريخ مع الاحتفاظ بالتعليقات القديمة؟»'],
      ['Son collègue confirme et lui montre un exemple. Cette explication lui évite de refaire une partie du travail.', 'يؤكد زميلها ذلك ويريها مثالًا. يجنبها هذا الشرح إعادة جزء من العمل.'],
      ['En fin de journée, elle lui demande un retour sur le dossier. Elle se sent plus à l’aise, même si tout est encore nouveau.', 'في نهاية اليوم تطلب رأيه في الملف. تشعر براحة أكبر، رغم أن كل شيء لا يزال جديدًا.'],
    ],
    questions: [
      { prompt: 'Pourquoi Leïla hésite-t-elle ?', options: ['Elle veut partir plus tôt.', 'Elle craint de paraître incompétente.', 'Elle refuse de modifier le dossier.'], answerIndex: 1, explanationAr: 'خشيتها تتعلق بالانطباع الذي قد تتركه أسئلتها لدى الزملاء.' },
      { prompt: 'À quoi sert sa reformulation ?', options: ['À vérifier ce qu’elle doit faire.', 'À critiquer les anciens commentaires.', 'À changer la date de la réunion.'], answerIndex: 0, explanationAr: 'تكرر المطلوب بصياغتها لكي يؤكد زميلها فهمها أو يصححه.' },
    ],
    chunks: [
      ['Si j’ai bien compris…', 'إذا فهمت جيدًا…', 'استعملها قبل إعادة صياغة كلام الشخص الآخر.'],
      ['Tu peux me montrer un exemple ?', 'هل يمكنك أن تريني مثالًا؟', '«Me» تعني «لي» هنا. قارن: montrer à Leïla → lui montrer.'],
      ['Je me sens plus à l’aise.', 'أشعر براحة أكبر.', '«À l’aise» تصف الارتياح والثقة في الموقف.'],
    ],
    retell: { prompt: 'Raconte comment Leïla dépasse son hésitation.', scaffold: ['Au début, elle…', 'Elle décide de…', 'Grâce à cette question…'], challenge: 'Reformule une consigne de travail et pose une question précise pour la vérifier.' },
    thinkingPrompt: 'Dans quelle situation as-tu hésité à poser une question utile ?',
  },
  {
    id: 'b1-weekend', level: 'B1', title: 'Changer de programme', topic: 'Les loisirs',
    summaryAr: 'احكِ ما كان مخططًا له، وما تغيّر، وكيف تكيفت مع الموقف.',
    passage: [
      ['Élodie et ses amis avaient prévu de passer le dimanche au bord d’un lac. Ils avaient préparé un pique-nique la veille.', 'كانت إيلودي وأصدقاؤها قد خططوا لقضاء الأحد قرب بحيرة. وأعدوا طعام النزهة في اليوم السابق.'],
      ['Au réveil, il pleuvait déjà et les prévisions annonçaient de la pluie toute la journée.', 'عندما استيقظوا كانت تمطر بالفعل، وكانت التوقعات تشير إلى استمرار المطر طوال اليوم.'],
      ['Certains voulaient quand même partir, alors qu’Élodie préférait trouver une activité à l’intérieur.', 'أراد بعضهم الذهاب رغم ذلك، بينما فضّلت إيلودي إيجاد نشاط في مكان مغلق.'],
      ['Après quelques messages, ils se sont mis d’accord pour visiter un musée près de chez eux.', 'بعد تبادل بعض الرسائل اتفقوا على زيارة متحف قرب منازلهم.'],
      ['Ils ont mangé le pique-nique chez un ami avant de sortir. Personne n’a eu besoin de préparer un autre repas.', 'تناولوا طعام النزهة في منزل صديق قبل الخروج. ولم يحتج أحد إلى إعداد وجبة أخرى.'],
      ['Le soir, Élodie était contente : la journée ne s’était pas passée comme prévu, mais ils avaient découvert quelque chose ensemble.', 'في المساء كانت إيلودي سعيدة؛ لم يسر اليوم كما خُطط له، لكنهم اكتشفوا شيئًا جديدًا معًا.'],
    ],
    questions: [
      { prompt: 'Pourquoi changent-ils de programme ?', options: ['Le lac est fermé.', 'Il pleut et cela devrait continuer.', 'Ils ont oublié le pique-nique.'], answerIndex: 1, explanationAr: 'السبب المذكور هو المطر وتوقع استمراره، لا إغلاق البحيرة.' },
      { prompt: 'Quel est le sentiment final d’Élodie ?', options: ['Elle regrette toute la journée.', 'Elle est contente malgré le changement.', 'Elle est fâchée contre ses amis.'], answerIndex: 1, explanationAr: 'تقدّر التجربة المشتركة رغم اختلافها عن الخطة الأولى.' },
    ],
    chunks: [
      ['On avait prévu de…', 'كنا قد خططنا لـ…', 'الماضي الأسبق يصف ما سبق حدثًا آخر في الماضي.'],
      ['On s’est mis d’accord pour…', 'اتفقنا على أن…', 'تعبير مناسب لوصف الوصول إلى قرار مشترك.'],
      ['Ça ne s’est pas passé comme prévu.', 'لم تسر الأمور كما كان مخططًا لها.', 'تعبير طبيعي عندما تتغير النتيجة أو مجريات الأحداث.'],
    ],
    retell: { prompt: 'Raconte les trois moments : le projet, le changement et le résultat.', scaffold: ['Ils avaient prévu…', 'Comme il pleuvait…', 'Finalement…'], challenge: 'Raconte un changement de programme réel ou inventé en une minute.' },
    thinkingPrompt: 'Préfères-tu tout organiser à l’avance ou décider au dernier moment ? Pourquoi ?',
  },
  {
    id: 'b1-avis', level: 'B1', title: 'On n’a pas vu le même film', topic: 'Donner son avis',
    summaryAr: 'عبّر عن اختلافك في الرأي، واذكر سببًا، وافهم وجهة نظر الآخر.',
    passage: [
      ['Après le cinéma, Rachid et Camille discutent du film qu’ils viennent de voir. Camille l’a beaucoup aimé.', 'بعد السينما يناقش رشيد وكاميل الفيلم الذي شاهداه للتو. أعجب كاميل كثيرًا.'],
      ['Rachid, lui, a trouvé le début trop lent. Il hésite à le dire, parce que Camille avait choisi le film.', 'أما رشيد فوجد بدايته بطيئة جدًا. يتردد في قول ذلك لأن كاميل هي التي اختارت الفيلم.'],
      ['Il commence par un point positif : « Les images étaient vraiment belles. En revanche, j’ai eu du mal à entrer dans l’histoire. »', 'يبدأ بنقطة إيجابية: «كانت الصور جميلة حقًا. لكنني واجهت صعوبة في الاندماج مع القصة.»'],
      ['Camille explique que ce rythme lui a permis de mieux comprendre les personnages. Rachid n’avait pas pensé à cela.', 'تشرح كاميل أن هذا الإيقاع ساعدها على فهم الشخصيات بصورة أفضل. لم يكن رشيد قد فكّر في ذلك.'],
      ['Il répond : « Je vois ce que tu veux dire. Ça ne change pas complètement mon avis, mais je comprends mieux le tien. »', 'يرد: «أفهم ما تقصدين. هذا لا يغيّر رأيي تمامًا، لكنني أفهم رأيك بصورة أفضل.»'],
      ['Ils continuent leur discussion sans chercher à décider qui a raison. Leur prochain film sera peut-être très différent.', 'يواصلان النقاش دون محاولة تحديد من منهما على حق. وقد يكون فيلمهما المقبل مختلفًا جدًا.'],
    ],
    questions: [
      { prompt: 'Qu’est-ce qui a gêné Rachid ?', options: ['Le prix du billet.', 'Le début trop lent.', 'La qualité des images.'], answerIndex: 1, explanationAr: 'أعجبته الصور، لكن البداية البطيئة جعلت اندماجه مع القصة صعبًا.' },
      { prompt: 'À la fin, Rachid…', options: ['adopte exactement l’avis de Camille.', 'refuse de l’écouter.', 'comprend son point de vue sans changer complètement d’avis.'], answerIndex: 2, explanationAr: 'فهم وجهة نظر الآخر لا يتطلب أن تصبح وجهتا النظر متطابقتين.' },
    ],
    chunks: [
      ['J’ai eu du mal à…', 'واجهت صعوبة في…', 'يتبعها مصدر: comprendre، choisir، entrer dans l’histoire.'],
      ['Je vois ce que tu veux dire.', 'أفهم ما تقصد.', 'تقرّ بفهم الفكرة، ولا تعني بالضرورة أنك توافق عليها.'],
      ['En revanche…', 'في المقابل… / لكن…', 'تربط بين نقطتين متعارضتين؛ استخدمها عندما يكون التقابل واضحًا.'],
    ],
    retell: { prompt: 'Présente les deux avis sur le film sans choisir un gagnant.', scaffold: ['Camille a aimé…', 'Rachid a trouvé…', 'Ils comprennent que…'], challenge: 'Donne un avis nuancé sur un film, un livre ou un lieu : une qualité et une limite.' },
    thinkingPrompt: 'Peut-on comprendre un avis sans être d’accord avec lui ? Donne un exemple.',
  },
  {
    id: 'b1-dire-non', level: 'B1', title: 'Dire non sans fermer la porte', topic: 'Les priorités',
    summaryAr: 'ضع حدودًا واضحة واعرض بديلًا بدل الموافقة على كل طلب.',
    passage: [
      ['Vendredi après-midi, un collègue demande à Sofia de relire un long document avant le soir.', 'بعد ظهر الجمعة يطلب زميل من صوفيا مراجعة مستند طويل قبل المساء.'],
      ['Elle voudrait l’aider, mais elle doit déjà terminer une présentation promise à son équipe.', 'تود مساعدته، لكنها مطالبة أصلًا بإنهاء عرض وعدت به فريقها.'],
      ['D’habitude, elle accepte tout et travaille plus tard. Cette fois, elle décide d’expliquer la situation.', 'عادةً تقبل كل الطلبات ثم تعمل حتى وقت متأخر. هذه المرة تقرر شرح الموقف.'],
      ['« Je ne pourrai pas relire tout le document aujourd’hui. En revanche, je peux regarder l’introduction pendant vingt minutes. »', '«لن أستطيع مراجعة المستند كله اليوم. لكن يمكنني مراجعة المقدمة لمدة عشرين دقيقة.»'],
      ['Son collègue accepte cette aide limitée et demande à une autre personne de vérifier les tableaux.', 'يقبل زميلها هذه المساعدة المحدودة ويطلب من شخص آخر مراجعة الجداول.'],
      ['Sofia termine sa présentation à l’heure. Elle réalise qu’une réponse précise peut être plus utile qu’une promesse impossible à tenir.', 'تنهي صوفيا عرضها في الموعد. وتدرك أن الإجابة الدقيقة قد تكون أنفع من وعد يستحيل الوفاء به.'],
    ],
    questions: [
      { prompt: 'Pourquoi Sofia ne peut-elle pas tout relire ?', options: ['Elle a une autre tâche à terminer.', 'Elle ne connaît pas son collègue.', 'Elle a perdu le document.'], answerIndex: 0, explanationAr: 'لديها التزام سابق بإتمام عرض لفريقها.' },
      { prompt: 'Quelle solution propose-t-elle ?', options: ['Tout remettre au mois prochain.', 'Relire seulement l’introduction.', 'Travailler toute la nuit.'], answerIndex: 1, explanationAr: 'تحدد الجزء الذي يمكنها مساعدته فيه والوقت المتاح له.' },
    ],
    chunks: [
      ['Je ne pourrai pas le faire aujourd’hui.', 'لن أستطيع فعل ذلك اليوم.', '«Pourrai» مستقبل «pouvoir». انتبه إلى اختلافه عن «pourrais» الشرطية.'],
      ['En revanche, je peux…', 'لكن يمكنني أن…', 'تساعدك على تقديم بديل عملي بعد رفض الطلب الكامل.'],
      ['Une promesse difficile à tenir.', 'وعد يصعب الوفاء به.', '«Tenir une promesse» هو التعبير الفرنسي للوفاء بوعد.'],
    ],
    retell: { prompt: 'Explique la décision de Sofia et son effet.', scaffold: ['On lui demande de…', 'Elle a déjà…', 'Elle propose plutôt de…'], challenge: 'Refuse poliment une demande trop urgente et propose une solution réaliste.' },
    thinkingPrompt: 'Qu’est-ce qui te paraît difficile quand tu dois dire non ?',
  },
  {
    id: 'b2-teletravail', level: 'B2', title: 'Trouver le bon équilibre', topic: 'Le travail',
    summaryAr: 'وازن بين مزايا خيار وقيوده، واقترح تجربة قابلة للتقييم.',
    passage: [
      ['Lors d’une réunion, une équipe discute du nombre de jours de télétravail. Plusieurs personnes aimeraient ne venir au bureau qu’une fois par semaine.', 'في اجتماع، يناقش فريق عدد أيام العمل عن بُعد. يفضل عدة أشخاص الحضور إلى المكتب مرة واحدة فقط أسبوعيًا.'],
      ['Nadia explique qu’elle se concentre mieux chez elle et qu’elle gagne du temps sur les trajets. Elle reconnaît toutefois que les échanges spontanés lui manquent parfois.', 'تشرح نادية أنها تركز بصورة أفضل في منزلها وتوفر وقت التنقل. لكنها تقر بأنها تفتقد أحيانًا النقاشات العفوية.'],
      ['Son collègue Thomas craint surtout que les nouveaux arrivants aient du mal à demander de l’aide. Pour lui, la question n’est pas seulement individuelle.', 'يخشى زميلها توماس خصوصًا أن يواجه الموظفون الجدد صعوبة في طلب المساعدة. والمسألة بالنسبة إليه ليست فردية فحسب.'],
      ['Plutôt que d’opposer les deux modes de travail, la responsable propose deux journées communes et des horaires où chacun reste joignable.', 'بدل وضع نمطي العمل في مواجهة أحدهما الآخر، تقترح المسؤولة يومين مشتركين وأوقاتًا يمكن فيها التواصل مع الجميع.'],
      ['L’équipe décide d’essayer cette organisation pendant six semaines. Elle évaluera la qualité de la collaboration, et pas uniquement le nombre de tâches terminées.', 'يقرر الفريق تجربة هذا التنظيم ستة أسابيع. وسيقيّم جودة التعاون، لا عدد المهام المنجزة وحده.'],
      ['Personne n’obtient exactement ce qu’il souhaitait au départ, mais tous savent pourquoi le compromis a été retenu et quand il sera réexaminé.', 'لا يحصل أحد على ما أراده في البداية تمامًا، لكن الجميع يفهم سبب اعتماد الحل الوسط وموعد إعادة النظر فيه.'],
    ],
    questions: [
      { prompt: 'Quelle nuance Nadia apporte-t-elle à son avis ?', options: ['Elle ne voit aucun avantage au télétravail.', 'Elle apprécie le télétravail mais regrette certains échanges.', 'Elle pense uniquement aux nouveaux arrivants.'], answerIndex: 1, explanationAr: 'تعترف بميزة العمل في المنزل وبجانب اجتماعي تفتقده في الوقت نفسه.' },
      { prompt: 'Pourquoi prévoir une période d’essai ?', options: ['Pour évaluer le compromis avant de le maintenir.', 'Pour éviter toute discussion future.', 'Pour mesurer seulement le nombre de tâches.'], answerIndex: 0, explanationAr: 'التجربة محددة المدة وتضم معايير أوسع من الإنتاج العددي، ثم يعاد تقييمها.' },
    ],
    chunks: [
      ['Je reconnais toutefois que…', 'أقرّ مع ذلك بأن…', 'تضيف قيدًا أو اعتراضًا مع الحفاظ على موقفك العام.'],
      ['Plutôt que d’opposer les deux options…', 'بدل وضع الخيارين في مواجهة أحدهما الآخر…', 'تعبير مفيد للانتقال من نزاع ثنائي إلى حل مركب.'],
      ['Ce compromis sera réexaminé.', 'سيُعاد النظر في هذا الحل الوسط.', '«Réexaminer» يعني مراجعة القرار في ضوء معلومات أو نتائج جديدة.'],
    ],
    retell: { prompt: 'Présente les arguments, le compromis et la manière de l’évaluer.', scaffold: ['D’un côté…', 'De l’autre…', 'L’équipe propose donc…'], challenge: 'Défends une organisation du travail puis formule toi-même son principal inconvénient.' },
    thinkingPrompt: 'Quels signes montrent qu’une équipe collabore bien, au-delà des chiffres ?',
  },
  {
    id: 'b2-velo', level: 'B2', title: 'Une rue pour plusieurs usages', topic: 'La vie locale',
    summaryAr: 'افهم مصالح متعددة في نقاش محلي وميّز الفرضيات من النتائج المؤكدة.',
    passage: [
      ['Dans un quartier fictif, la mairie envisage de transformer une partie des places de stationnement en piste cyclable. Une réunion est organisée pour recueillir les avis.', 'في حي افتراضي، تدرس البلدية تحويل جزء من مواقف السيارات إلى مسار للدراجات. ويُعقد اجتماع لجمع الآراء.'],
      ['Des habitants soutiennent le projet : ils voudraient que leurs enfants puissent aller à l’école à vélo dans de meilleures conditions.', 'يؤيد بعض السكان المشروع، إذ يرغبون في أن يتمكن أطفالهم من الذهاب إلى المدرسة بالدراجات في ظروف أفضل.'],
      ['Une commerçante s’inquiète des livraisons. Elle ne s’oppose pas aux vélos, mais elle demande comment les camions pourront accéder à sa boutique.', 'تقلق صاحبة متجر بشأن توصيل البضائع. وهي لا تعارض الدراجات، لكنها تسأل كيف ستصل الشاحنات إلى متجرها.'],
      ['Un riverain rappelle également que certaines personnes ont besoin de leur voiture. À ses yeux, il faut éviter de présenter tous les automobilistes comme un seul groupe.', 'ويذكّر أحد السكان بأن بعض الأشخاص يحتاجون إلى سياراتهم. ويرى ضرورة تجنب التعامل مع جميع السائقين بوصفهم مجموعة واحدة متجانسة.'],
      ['La mairie propose de préciser les horaires de livraison et de tester l’aménagement sur une petite portion de rue avant d’aller plus loin.', 'تقترح البلدية تحديد أوقات التسليم وتجربة التهيئة على جزء صغير من الشارع قبل التوسع.'],
      ['Les participants demandent que le bilan porte aussi sur l’accessibilité et les usages réels. Les effets annoncés devront être observés, pas seulement supposés.', 'يطلب المشاركون أن يشمل التقييم سهولة الوصول والاستخدامات الفعلية أيضًا. وينبغي رصد الآثار المتوقعة لا مجرد افتراضها.'],
    ],
    questions: [
      { prompt: 'Que demande principalement la commerçante ?', options: ['L’interdiction de tous les vélos.', 'Une réponse concrète sur les livraisons.', 'La fermeture de la rue.'], answerIndex: 1, explanationAr: 'اعتراضها يتعلق بتنظيم التسليم، وليس برفض الدراجات من حيث المبدأ.' },
      { prompt: 'Quelle distinction la dernière phrase souligne-t-elle ?', options: ['Entre effets attendus et effets constatés.', 'Entre école et commerce uniquement.', 'Entre tous les habitants et aucun habitant.'], answerIndex: 0, explanationAr: 'التوقع أو الادعاء لا يعادل نتيجة جرى رصدها بعد التجربة.' },
    ],
    chunks: [
      ['Je ne m’oppose pas au principe, mais…', 'لا أعارض المبدأ، لكن…', 'تفصل بين قبول الفكرة والاعتراض على طريقة تطبيقها.'],
      ['À mes yeux…', 'من وجهة نظري…', 'تقدّم رأيًا دون إظهاره على أنه حقيقة يتفق عليها الجميع.'],
      ['Avant d’aller plus loin.', 'قبل المضي أبعد.', 'تستخدم عند اقتراح اختبار أو تحقق قبل توسيع مشروع.'],
    ],
    retell: { prompt: 'Explique le projet et trois préoccupations différentes.', scaffold: ['Le projet consiste à…', 'Certains habitants souhaitent…', 'D’autres demandent que…'], challenge: 'Propose une amélioration pour ton quartier et réponds à une objection raisonnable.' },
    thinkingPrompt: 'Comment peut-on vérifier qu’un changement dans une rue profite vraiment aux habitants ?',
  },
  {
    id: 'b2-reparer', level: 'B2', title: 'Réparer ou remplacer ?', topic: 'La consommation',
    summaryAr: 'ابنِ قرارًا على معايير متعددة وعبّر عن عدم اليقين.',
    passage: [
      ['L’ordinateur de Julien s’éteint sans prévenir. Son premier réflexe est d’en acheter un nouveau, mais une amie lui conseille de demander un diagnostic.', 'ينطفئ حاسوب جوليان دون إنذار. يفكر أولًا في شراء آخر جديد، لكن صديقة تنصحه بطلب فحص لتحديد العطل.'],
      ['Le réparateur pense que la batterie est en cause. Il précise cependant qu’il ne pourra en être certain qu’après quelques tests.', 'يعتقد المصلح أن البطارية هي السبب. لكنه يوضح أنه لن يتأكد إلا بعد إجراء بعض الاختبارات.'],
      ['Julien compare le prix annoncé avec celui d’un appareil neuf. Il tient aussi compte du temps nécessaire pour transférer ses fichiers et réinstaller ses logiciels.', 'يقارن جوليان السعر المعلن بثمن جهاز جديد، ويأخذ أيضًا في الحسبان وقت نقل ملفاته وإعادة تثبيت برامجه.'],
      ['Son amie lui rappelle qu’une réparation n’est pas toujours la bonne solution : tout dépend de l’état général de l’appareil et de ses besoins.', 'تذكره صديقته بأن الإصلاح ليس الحل الأفضل دائمًا؛ فالأمر يعتمد على حالة الجهاز العامة واحتياجاته.'],
      ['Il demande donc un devis détaillé avant de donner son accord. Si d’autres problèmes sont découverts, il souhaite être prévenu avant toute intervention supplémentaire.', 'لذلك يطلب عرض تكلفة مفصلًا قبل الموافقة. وإذا اكتُشفت أعطال أخرى، يريد إبلاغه قبل إجراء أي عمل إضافي.'],
      ['La décision lui prend un peu plus de temps, mais elle repose désormais sur des informations précises plutôt que sur une réaction à chaud.', 'يستغرق القرار وقتًا أطول قليلًا، لكنه يستند الآن إلى معلومات دقيقة بدل رد فعل متسرع.'],
    ],
    questions: [
      { prompt: 'Le réparateur est-il déjà certain de la cause ?', options: ['Oui, il a terminé tous les tests.', 'Non, il présente une hypothèse à vérifier.', 'Non, il refuse tout diagnostic.'], answerIndex: 1, explanationAr: 'يرجح سببًا لكنه يربط التأكد بنتائج الاختبارات.' },
      { prompt: 'Quel élément Julien prend-il en compte en plus du prix ?', options: ['Le temps de transfert et de réinstallation.', 'L’avis de tous ses voisins.', 'La couleur de la boutique.'], answerIndex: 0, explanationAr: 'يقارن أيضًا الجهد والوقت اللازمين للانتقال إلى جهاز جديد.' },
    ],
    chunks: [
      ['Il faut tenir compte de…', 'ينبغي أخذ… في الحسبان.', '«Tenir compte de» تقدم معيارًا مهمًا في القرار.'],
      ['Tout dépend de…', 'الأمر كله يعتمد على…', 'تستخدم لتجنب إجابة قطعية عندما تختلف الحالات.'],
      ['Réagir à chaud.', 'التصرف تحت تأثير الانفعال اللحظي.', 'لا يتعلق التعبير بدرجة الحرارة حرفيًا، بل بسرعة رد الفعل.'],
    ],
    retell: { prompt: 'Explique comment Julien construit sa décision.', scaffold: ['Au départ…', 'Le diagnostic reste…', 'Il compare… avant de…'], challenge: 'Compare deux options d’achat en présentant trois critères et une incertitude.' },
    thinkingPrompt: 'Raconte une fois où attendre avant d’acheter t’a aidé à mieux décider.',
  },
  {
    id: 'b2-reunion', level: 'B2', title: 'Sortir d’une réunion avec un vrai plan', topic: 'La collaboration',
    summaryAr: 'لخّص نقاشًا وحدد ما اتُفق عليه ومن سيتولى الخطوات التالية.',
    passage: [
      ['Depuis une demi-heure, une équipe discute d’un problème récurrent : les demandes des clients arrivent par plusieurs canaux et certaines restent sans réponse.', 'منذ نصف ساعة يناقش فريق مشكلة متكررة: تصل طلبات العملاء عبر قنوات متعددة، ويظل بعضها دون إجابة.'],
      ['Chacun raconte un exemple différent. La discussion devient intéressante, mais personne ne sait vraiment quelle décision doit être prise.', 'يروي كل شخص مثالًا مختلفًا. يصبح النقاش مثيرًا للاهتمام، لكن لا أحد يعرف بوضوح القرار المطلوب اتخاذه.'],
      ['Mélanie intervient : « Si on résume, nous avons besoin d’un endroit commun pour suivre les demandes. Est-ce qu’on est d’accord sur ce point ? »', 'تتدخل ميلاني: «إذا لخّصنا الأمر، فنحن نحتاج إلى مكان مشترك لمتابعة الطلبات. هل نتفق على هذه النقطة؟»'],
      ['Après accord, elle propose de tester un tableau partagé pendant deux semaines. Un collègue préparera le modèle, un autre expliquera son fonctionnement à l’équipe.', 'بعد الموافقة، تقترح تجربة جدول مشترك لمدة أسبوعين. سيعد أحد الزملاء النموذج، وسيشرح آخر طريقة استخدامه للفريق.'],
      ['Ils fixent aussi une règle : chaque demande doit avoir une personne responsable et une prochaine action clairement indiquée.', 'ويضعون قاعدة أيضًا: يجب تحديد مسؤول عن كل طلب وخطوة تالية واضحة.'],
      ['La réunion se termine par un court récapitulatif écrit. Le tableau n’est pas présenté comme une solution parfaite, mais comme une méthode à vérifier ensemble.', 'ينتهي الاجتماع بملخص مكتوب قصير. ولا يُعرض الجدول باعتباره حلًا مثاليًا، بل طريقة سيختبرونها معًا.'],
    ],
    questions: [
      { prompt: 'Qu’est-ce qui manque au début de la discussion ?', options: ['Des exemples.', 'Un objectif de décision clair.', 'Des clients.'], answerIndex: 1, explanationAr: 'توجد أمثلة كثيرة، لكن القرار الذي يفترض الوصول إليه غير واضح.' },
      { prompt: 'Pourquoi le récapitulatif final est-il utile ?', options: ['Il remplace définitivement toute réunion.', 'Il permet de savoir qui fait quoi et quelle est la prochaine étape.', 'Il prouve que le tableau est parfait.'], answerIndex: 1, explanationAr: 'يثبت الاتفاق ويوضح المسؤوليات والخطوات دون ادعاء أن الحل نهائي.' },
    ],
    chunks: [
      ['Est-ce qu’on est d’accord sur ce point ?', 'هل نتفق على هذه النقطة؟', 'تحقق من نقطة محددة قبل الانتقال إلى بقية الخطة.'],
      ['Qui se charge de la prochaine étape ?', 'من سيتولى الخطوة التالية؟', '«Se charger de» تعني تحمّل مسؤولية تنفيذ شيء.'],
      ['Faisons un court récapitulatif.', 'لنقدّم ملخصًا قصيرًا.', '«Récapitulatif» يجمع النقاط التي سبق بحثها.'],
    ],
    retell: { prompt: 'Résume le problème et le plan décidé par l’équipe.', scaffold: ['Le problème est que…', 'L’équipe va tester…', 'Pour chaque demande…'], challenge: 'À partir d’un problème quotidien, propose un plan avec un responsable, une action et une échéance.' },
    thinkingPrompt: 'Comment reconnais-tu une réunion utile ?',
  },
  {
    id: 'b2-titre', level: 'B2', title: 'Un titre ne raconte pas tout', topic: 'Les médias',
    summaryAr: 'اقرأ ادعاءً بحذر، وابحث عن السياق، وميّز العينة من التعميم.',
    passage: [
      ['En faisant défiler son téléphone, Anaïs lit un titre affirmant que les jeunes ne lisent plus. Elle est surprise, car plusieurs de ses amis lisent régulièrement.', 'أثناء تصفح هاتفها تقرأ أناييس عنوانًا يزعم أن الشباب لم يعودوا يقرؤون. تتفاجأ لأن عدة أصدقاء لها يقرؤون بانتظام.'],
      ['Au lieu de partager immédiatement l’article, elle l’ouvre pour comprendre sur quoi repose cette affirmation.', 'بدل مشاركة المقال فورًا، تفتحه لتفهم الأساس الذي يستند إليه الادعاء.'],
      ['Elle découvre que le texte parle d’un petit questionnaire réalisé dans un seul établissement. Les questions portent uniquement sur les romans imprimés.', 'تكتشف أن النص يتناول استبيانًا صغيرًا أُجري في مؤسسة واحدة فقط، وأن أسئلته تتعلق بالروايات المطبوعة وحدها.'],
      ['Le titre lui paraît alors trop général. Il ne distingue ni les différents types de lecture ni la diversité des personnes interrogées.', 'يبدو لها العنوان عندئذٍ واسع التعميم، إذ لا يميز أنواع القراءة المختلفة ولا تنوع الأشخاص الذين شملهم الاستبيان.'],
      ['Anaïs ne conclut pas que le questionnaire est inutile. Elle pense simplement que ses résultats doivent être présentés avec leurs limites.', 'لا تستنتج أناييس أن الاستبيان عديم الفائدة، بل ترى ببساطة وجوب عرض نتائجه مع توضيح حدوده.'],
      ['Quand elle en parle à ses amis, elle précise ce qu’elle sait et ce qu’elle ignore encore. Leur conversation porte davantage sur la question que sur le titre.', 'عندما تناقش الموضوع مع أصدقائها، توضح ما تعرفه وما لا تزال تجهله. ويركز حديثهم على المسألة أكثر من العنوان.'],
    ],
    questions: [
      { prompt: 'Quelle limite Anaïs repère-t-elle ?', options: ['Le questionnaire concerne un contexte très limité.', 'L’article ne contient aucune question.', 'Tous les lecteurs ont répondu au questionnaire.'], answerIndex: 0, explanationAr: 'العينة محدودة بمؤسسة واحدة، ونوع القراءة المحدد هو الروايات المطبوعة.' },
      { prompt: 'Quel est son avis final sur le questionnaire ?', options: ['Il est forcément inventé.', 'Il est inutile dans tous les cas.', 'Il peut être utile si ses limites sont expliquées.'], answerIndex: 2, explanationAr: 'هي تنتقد تعميم النتائج، ولا ترفض وجود فائدة محدودة لها.' },
    ],
    chunks: [
      ['Sur quoi repose cette affirmation ?', 'على ماذا يستند هذا الادعاء؟', 'سؤال عن الدليل أو الأساس، وليس مجرد التعبير عن عدم الإعجاب.'],
      ['Le titre me paraît trop général.', 'يبدو لي العنوان مفرطًا في التعميم.', '«Me paraît» يميز تقييمك عن حقيقة قطعية.'],
      ['Il faut en préciser les limites.', 'ينبغي توضيح حدوده.', 'الضمير «en» يعود هنا على الشيء الذي تريد تحديد حدوده.'],
    ],
    retell: { prompt: 'Raconte comment Anaïs passe d’une réaction à une lecture critique.', scaffold: ['D’abord, le titre…', 'En lisant, elle découvre que…', 'Elle en conclut seulement que…'], challenge: 'Imagine un titre trop général puis reformule-le de façon plus précise.' },
    thinkingPrompt: 'Quelles questions te poses-tu avant de partager une information ?',
  },
  {
    id: 'c1-horaires', level: 'C1', title: 'Un service accessible, mais à quelles conditions ?', topic: 'La vie collective',
    summaryAr: 'حلّل اقتراحًا عامًا مع مراعاة أثره على فئات مختلفة وشروط تطبيقه.',
    passage: [
      ['Une médiathèque fictive envisage d’ouvrir un soir de plus par semaine. Présentée comme une simple extension des horaires, la proposition suscite pourtant un débat sur la manière de répartir les moyens disponibles.', 'تدرس مكتبة افتراضية إضافة مساء آخر إلى أوقات افتتاحها الأسبوعية. ورغم تقديم المقترح بوصفه تمديدًا بسيطًا للمواعيد، فإنه يثير نقاشًا حول توزيع الموارد المتاحة.'],
      ['Les personnes qui travaillent tard y voient la possibilité d’accéder enfin aux collections sans poser un jour de congé. Des usagers réguliers soulignent toutefois qu’un horaire supplémentaire ne suffit pas si les transports deviennent rares à la fermeture.', 'يرى من يعملون حتى وقت متأخر فرصة للوصول إلى المجموعات دون أخذ يوم إجازة. لكن مستخدمين معتادين يشيرون إلى أن الوقت الإضافي لا يكفي إذا ندرت وسائل النقل عند الإغلاق.'],
      ['Du côté du personnel, la question porte moins sur le principe de l’ouverture que sur les conditions de travail. À effectif inchangé, cette extension pourrait obliger à réduire l’accueil à d’autres moments.', 'أما العاملون فيركزون على ظروف العمل أكثر من مبدأ فتح المكتبة. فمع بقاء عدد الموظفين ثابتًا، قد يفرض التمديد تقليص الاستقبال في أوقات أخرى.'],
      ['La directrice propose donc de distinguer l’objectif des modalités : élargir l’accès constitue le but commun, tandis que le choix du soir, les activités proposées et l’organisation des équipes restent à discuter.', 'لذلك تقترح المديرة الفصل بين الهدف وطرائق التنفيذ: توسيع الوصول هو الغاية المشتركة، بينما يظل اختيار المساء والأنشطة وتنظيم الفرق قابلًا للنقاش.'],
      ['Un essai limité permettra de recueillir les usages, mais aussi les difficultés rencontrées. Le nombre d’entrées ne sera pas le seul indicateur : il faudra comprendre qui vient, qui ne peut toujours pas venir et pourquoi.', 'ستتيح تجربة محدودة رصد الاستخدامات والصعوبات أيضًا. ولن يكون عدد الزيارات المؤشر الوحيد؛ بل ينبغي فهم من يأتي، ومن لا يزال عاجزًا عن الحضور، ولماذا.'],
      ['Le compromis ne consiste donc pas à faire un peu plaisir à chacun. Il vise à vérifier si l’amélioration annoncée bénéficie effectivement aux publics concernés, sans déplacer silencieusement les contraintes vers d’autres personnes.', 'إذن لا يقتصر الحل الوسط على إرضاء كل طرف جزئيًا، بل يهدف إلى التحقق من أن التحسين المعلن يفيد الفئات المعنية فعلًا، دون نقل الأعباء بصمت إلى أشخاص آخرين.'],
    ],
    questions: [
      { prompt: 'Pourquoi distinguer objectif et modalités ?', options: ['Pour abandonner l’objectif d’accès.', 'Pour maintenir une finalité commune tout en discutant les moyens.', 'Pour éviter de consulter le personnel.'], answerIndex: 1, explanationAr: 'يمكن الاتفاق على الغاية دون اعتبار طريقة التنفيذ الأولى الحل الوحيد الممكن.' },
      { prompt: 'Que signifie « déplacer silencieusement les contraintes » ?', options: ['Faire disparaître toutes les difficultés.', 'Changer le bâtiment de place.', 'Faire supporter les difficultés à d’autres sans le reconnaître clairement.'], answerIndex: 2, explanationAr: 'المقصود انتقال الأعباء إلى فئة أخرى دون أن يظهر ذلك في عرض المشروع.' },
    ],
    chunks: [
      ['La question porte moins sur… que sur…', 'تتعلق المسألة بدرجة أقل بـ… وبدرجة أكبر بـ…', 'بنية دقيقة لإعادة تحديد مركز النقاش دون نفي الجانب الأول تمامًا.'],
      ['Distinguer l’objectif des modalités.', 'التمييز بين الهدف وطرائق التنفيذ.', 'تساعدك على فصل الاتفاق على الغاية عن الخلاف حول الوسائل.'],
      ['À effectif inchangé.', 'مع بقاء عدد العاملين دون تغيير.', 'تركيب موجز يوضح شرطًا له أثر في النتيجة.'],
    ],
    retell: { prompt: 'Présente la proposition, ses tensions et les conditions d’une évaluation pertinente.', scaffold: ['L’objectif affiché est…', 'Toutefois, selon les acteurs…', 'Une évaluation pertinente devrait…'], challenge: 'Défends une amélioration d’un service public en anticipant deux effets indirects possibles.' },
    thinkingPrompt: 'Comment éviter qu’une amélioration visible pour certains crée une difficulté moins visible pour d’autres ?',
  },
  {
    id: 'c1-ia-travail', level: 'C1', title: 'Gagner du temps sans perdre le jugement', topic: 'Le numérique',
    summaryAr: 'ناقش استخدام أداة ذكية، وافصل المساعدة عن المسؤولية عن النتيجة.',
    passage: [
      ['Dans une association fictive, l’équipe souhaite utiliser un assistant numérique pour préparer des réponses aux demandes courantes. Le gain attendu concerne surtout les premières versions, souvent répétitives.', 'في جمعية افتراضية، يرغب الفريق في استخدام مساعد رقمي لإعداد الردود على الطلبات المعتادة. ويتعلق التوفير المتوقع خصوصًا بالمسودات الأولى التي غالبًا ما تتكرر.'],
      ['Une salariée accueille l’idée favorablement, à condition que le temps économisé serve aussi à mieux traiter les situations complexes. Elle redoute qu’il soit immédiatement transformé en objectif de volume supplémentaire.', 'ترحب إحدى الموظفات بالفكرة بشرط أن يُستخدم الوقت الموفر لتحسين معالجة الحالات المعقدة أيضًا. وتخشى تحويله فورًا إلى هدف لزيادة حجم العمل.'],
      ['Un collègue ajoute qu’un texte fluide peut donner une impression de fiabilité sans que son contenu ait été vérifié. Pour lui, la qualité de la formulation ne dispense jamais de contrôler les informations importantes.', 'يضيف زميل أن النص السلس قد يعطي انطباعًا بالموثوقية دون التحقق من مضمونه. ويرى أن جودة الصياغة لا تعفي مطلقًا من فحص المعلومات المهمة.'],
      ['L’équipe décide de commencer par des demandes simples, sans données personnelles inutiles. Une personne devra relire chaque réponse avant son envoi et pouvoir retrouver les documents sur lesquels elle s’appuie.', 'يقرر الفريق البدء بطلبات بسيطة دون بيانات شخصية غير ضرورية. وسيراجع شخص كل رد قبل إرساله، مع إمكانية الرجوع إلى الوثائق التي يستند إليها.'],
      ['Les erreurs repérées seront consignées pour adapter la méthode. Le suivi portera autant sur les corrections nécessaires que sur la rapidité, afin de ne pas confondre automatisation et amélioration.', 'ستُسجّل الأخطاء المكتشفة لتعديل الطريقة. وستشمل المتابعة التصحيحات المطلوبة بقدر ما تشمل السرعة، حتى لا تُخلط الأتمتة بالتحسن.'],
      ['L’assistant reste ainsi un outil de préparation. La responsabilité de comprendre la demande, d’exercer un jugement et d’assumer la réponse demeure humaine, même lorsque la première formulation vient d’une machine.', 'وهكذا يبقى المساعد أداة للإعداد. وتظل مسؤولية فهم الطلب وإعمال الحكم وتحمل الرد بشرية، حتى عندما تأتي الصياغة الأولى من آلة.'],
    ],
    questions: [
      { prompt: 'Quelle crainte exprime la salariée ?', options: ['Que le gain de temps serve seulement à augmenter le volume demandé.', 'Que toutes les demandes deviennent complexes.', 'Que les textes soient toujours trop courts.'], answerIndex: 0, explanationAr: 'تشترط أن يفيد الوقت الموفر جودة العمل، لا أن يتحول فقط إلى مطالب كمية أعلى.' },
      { prompt: 'Quelle confusion le suivi cherche-t-il à éviter ?', options: ['Entre première version et brouillon.', 'Entre emploi d’un outil et amélioration effective du service.', 'Entre association et entreprise.'], answerIndex: 1, explanationAr: 'استخدام الأداة بحد ذاته لا يثبت أن جودة الخدمة تحسنت؛ لذلك تُرصد التصحيحات والسرعة معًا.' },
    ],
    chunks: [
      ['À condition que le temps soit bien utilisé.', 'بشرط أن يُستخدم الوقت بصورة جيدة.', '«À condition que» تتبعها صيغة subjonctif؛ هنا «soit».'],
      ['Cela ne dispense pas de vérifier.', 'هذا لا يعفي من التحقق.', 'تعبير يوضح بقاء واجب أو خطوة ضرورية رغم وجود مساعدة.'],
      ['Ne pas confondre rapidité et qualité.', 'عدم الخلط بين السرعة والجودة.', 'بنية «confondre A et B» مفيدة لتمييز مفهومين مترابطين لكن مختلفين.'],
    ],
    retell: { prompt: 'Expose les bénéfices attendus, les risques évoqués et le cadre proposé.', scaffold: ['Le bénéfice envisagé concerne…', 'La réserve principale porte sur…', 'Pour préserver…, l’équipe…'], challenge: 'Présente une position nuancée sur un outil numérique sans te limiter à «pour» ou «contre».' },
    thinkingPrompt: 'Quelle décision voudrais-tu toujours comprendre toi-même, même si un outil peut la préparer ?',
  },
  {
    id: 'c1-mots', level: 'C1', title: 'Quand les mots orientent le débat', topic: 'L’argumentation',
    summaryAr: 'لاحظ أثر اختيار الكلمات في النقاش وأعد صياغة موقف الآخر بأمانة.',
    passage: [
      ['Au cours d’un échange sur l’organisation du travail, deux collègues semblent en désaccord sur presque tout. L’un parle de souplesse, l’autre de disponibilité permanente.', 'خلال نقاش حول تنظيم العمل، يبدو زميلان مختلفين في كل شيء تقريبًا. يتحدث أحدهما عن المرونة، بينما يتحدث الآخر عن التوفر الدائم.'],
      ['Ils décrivent pourtant une même proposition : permettre à chacun de choisir certains horaires tout en garantissant des moments communs. Les mots employés mettent en avant des conséquences différentes.', 'ومع ذلك يصفان اقتراحًا واحدًا: السماح لكل شخص باختيار بعض الأوقات مع ضمان فترات مشتركة. وتبرز الكلمات المستخدمة نتائج مختلفة.'],
      ['Une troisième personne leur demande de préciser ce qu’ils entendent par leurs termes. La souplesse désigne-t-elle le choix réel des horaires ou seulement la possibilité de les déplacer ?', 'تطلب منهما شخص ثالث توضيح المقصود بمصطلحاتهما. هل تعني المرونة اختيارًا حقيقيًا للمواعيد أم مجرد إمكانية نقلها؟'],
      ['De la même manière, être joignable signifie-t-il répondre immédiatement ou simplement consulter les messages à des moments convenus ? Sans cette précision, chacun répond à une version différente du projet.', 'وبالمثل، هل تعني إمكانية التواصل الرد فورًا أم مراجعة الرسائل في أوقات متفق عليها؟ دون هذا التحديد، يرد كل شخص على نسخة مختلفة من المشروع.'],
      ['Les collègues reformulent alors leurs attentes de façon concrète. Ils découvrent un accord possible sur les horaires choisis, mais un désaccord réel sur le délai de réponse.', 'يعيد الزميلان عندئذٍ صياغة توقعاتهما بصورة عملية. ويكتشفان إمكانية الاتفاق على اختيار المواعيد، مع وجود خلاف حقيقي حول مهلة الرد.'],
      ['Clarifier le vocabulaire n’a donc pas supprimé le conflit. Cela l’a rendu plus précis, ce qui permet de discuter d’un point négociable au lieu d’attribuer à l’autre une intention qu’il n’a pas exprimée.', 'إذن لم يؤد توضيح المفردات إلى إلغاء الخلاف، بل جعله أدق، بما يسمح بمناقشة نقطة قابلة للتفاوض بدل نسب نية إلى الآخر لم يعبّر عنها.'],
    ],
    questions: [
      { prompt: 'Quel est l’effet principal de la clarification ?', options: ['Elle révèle plus précisément l’accord possible et le désaccord réel.', 'Elle prouve que personne n’avait de désaccord.', 'Elle oblige tous les collègues à utiliser les mêmes horaires.'], answerIndex: 0, explanationAr: 'لم يختفِ الخلاف؛ بل أصبح موضوعه محددًا بعد ضبط معاني الكلمات.' },
      { prompt: 'Pourquoi les termes «souplesse» et «disponibilité permanente» ne sont-ils pas neutres ici ?', options: ['Ils sont grammaticalement incorrects.', 'Ils soulignent des conséquences différentes de la même proposition.', 'Ils désignent forcément deux entreprises différentes.'], answerIndex: 1, explanationAr: 'الكلمة الأولى تبرز فائدة محتملة، والثانية تبرز عبئًا محتملًا، فتؤثران في فهم المقترح.' },
    ],
    chunks: [
      ['Qu’entendez-vous exactement par… ?', 'ماذا تقصدون تحديدًا بـ…؟', 'سؤال عن المعنى المقصود يساعد على تجنب الرد على تصور مختلف.'],
      ['Si je reformule votre position…', 'إذا أعدت صياغة موقفكم…', 'أتبعها بإعادة صياغة منصفة ثم اطلب التأكيد.'],
      ['Attribuer une intention à quelqu’un.', 'نسب نية إلى شخص.', 'يميّز بين ما قاله الشخص فعلًا وبين تفسيرك لدوافعه.'],
    ],
    retell: { prompt: 'Explique comment un désaccord vague devient un désaccord précis.', scaffold: ['Les collègues emploient…', 'En précisant les termes…', 'Le désaccord porte finalement sur…'], challenge: 'Choisis un mot courant mais ambigu, définis-le dans un contexte et donne un contre-exemple.' },
    thinkingPrompt: 'Quel mot provoque parfois des malentendus dans les discussions autour de toi ?',
  },
  {
    id: 'c1-tourisme', level: 'C1', title: 'Un quartier vivant pour qui ?', topic: 'La ville',
    summaryAr: 'اجمع وجهات نظر متباينة في عرض متوازن واقترح معيارًا للحكم على الحلول.',
    passage: [
      ['Dans un quartier fictif devenu très fréquenté le week-end, les habitants débattent de la place du tourisme. Le même changement est décrit tantôt comme un renouveau, tantôt comme une perte de vie locale.', 'في حي افتراضي أصبح مزدحمًا جدًا في عطلات نهاية الأسبوع، يناقش السكان مكانة السياحة. ويُوصف التغير نفسه تارةً بأنه انتعاش، وتارةً بأنه فقدان للحياة المحلية.'],
      ['Un restaurateur explique que les visiteurs lui permettent de maintenir son activité pendant certaines périodes creuses. Il reconnaît néanmoins que le bruit tardif peut devenir difficile à supporter pour les voisins.', 'يشرح صاحب مطعم أن الزوار يساعدونه على استمرار نشاطه في بعض فترات الركود. ومع ذلك يقر بأن الضوضاء المتأخرة قد تصبح صعبة الاحتمال للجيران.'],
      ['Une habitante insiste sur les usages ordinaires : faire ses courses, rentrer chez soi ou laisser jouer les enfants. Selon elle, un lieu peut sembler animé tout en devenant moins accueillant pour ceux qui y vivent.', 'تركز إحدى السكان على الاستخدامات اليومية: التسوق والعودة إلى المنزل وترك الأطفال يلعبون. وترى أن المكان قد يبدو نابضًا بالحركة بينما يصبح أقل ترحيبًا بمن يعيشون فيه.'],
      ['Un guide met en garde contre une opposition systématique entre visiteurs et résidents. Il propose de mieux répartir les parcours et d’expliquer les règles locales, sans présenter cette mesure comme suffisante à elle seule.', 'يحذر مرشد من وضع الزوار والسكان دائمًا في مواجهة بعضهم. ويقترح توزيع المسارات بصورة أفضل وشرح القواعد المحلية، دون اعتبار هذا الإجراء كافيًا وحده.'],
      ['Le groupe convient qu’aucun indicateur isolé ne résumera la situation. La fréquentation, les conditions de vie et la diversité des commerces devront être examinées ensemble.', 'يتفق المشاركون على أن أي مؤشر منفرد لن يلخص الوضع. وينبغي النظر معًا في أعداد الزوار وظروف الحياة وتنوع المتاجر.'],
      ['La discussion déplace ainsi la question : il ne s’agit plus seulement d’attirer davantage de monde, mais de déterminer quel équilibre permet au quartier de rester habitable, accueillant et économiquement actif.', 'وهكذا يعيد النقاش تحديد السؤال: لم يعد الأمر مجرد جذب عدد أكبر من الناس، بل تحديد التوازن الذي يبقي الحي صالحًا للعيش ومرحبًا بالزوار ونشطًا اقتصاديًا.'],
    ],
    questions: [
      { prompt: 'Quelle tension la résidente met-elle en évidence ?', options: ['Un quartier animé peut devenir moins pratique pour ses habitants.', 'Les commerces sont toujours inutiles aux habitants.', 'Toute visite empêche les enfants de jouer.'], answerIndex: 0, explanationAr: 'تقارن المظهر الحيوي للمكان بمدى ملاءمته الفعلية للحياة اليومية، دون تعميم مطلق.' },
      { prompt: 'Quelle est la position du guide ?', options: ['Il affirme que son idée résout tout.', 'Il propose une mesure utile tout en reconnaissant ses limites.', 'Il refuse toute règle locale.'], answerIndex: 1, explanationAr: 'يقترح تنظيم المسارات وشرح القواعد، مع التصريح بأن ذلك لا يكفي وحده.' },
    ],
    chunks: [
      ['Tantôt… tantôt…', 'تارةً… وتارةً…', 'تعرض وصفين أو حالتين تتعاقبان أو تختلفان بحسب المنظور.'],
      ['Cette mesure ne suffit pas à elle seule.', 'هذا الإجراء لا يكفي وحده.', 'تعترف بفائدة إجراء دون المبالغة في نطاق أثره.'],
      ['Déplacer la question.', 'إعادة تحديد السؤال أو زاوية النظر.', 'المقصود هنا تغيير إطار التفكير، لا نقل سؤال ماديًا.'],
    ],
    retell: { prompt: 'Fais une synthèse des trois points de vue puis formule la question commune.', scaffold: ['Le restaurateur met en avant…', 'La résidente rappelle…', 'Au-delà de cette opposition…'], challenge: 'Présente un conflit d’usages dans un lieu partagé sans caricaturer aucun des groupes.' },
    thinkingPrompt: 'Qu’est-ce qui rend un quartier agréable à vivre au quotidien ?',
  },
  {
    id: 'c1-mesurer', level: 'C1', title: 'Progresser sans tout réduire à un chiffre', topic: 'L’apprentissage',
    summaryAr: 'فرّق بين النشاط الذي يسهل قياسه والمهارة التي تريد تطويرها فعلًا.',
    passage: [
      ['Après plusieurs mois d’apprentissage du français, Amine a accumulé des centaines de séances et de nombreux points dans son application. Pourtant, une conversation improvisée lui paraît encore difficile.', 'بعد عدة أشهر من تعلم الفرنسية، جمع أمين مئات الجلسات ونقاطًا كثيرة في تطبيقه. ومع ذلك لا تزال المحادثة العفوية تبدو صعبة له.'],
      ['Il serait tentant d’en conclure que tous ses efforts ont été inutiles. Son enseignante lui propose plutôt de distinguer l’activité réalisée de la compétence qu’il souhaite développer.', 'قد يميل إلى استنتاج أن جميع جهوده كانت بلا فائدة. لكن معلمته تقترح بدل ذلك التمييز بين النشاط الذي أنجزه والمهارة التي يريد تطويرها.'],
      ['Reconnaître une phrase après l’avoir vue plusieurs fois ne demande pas exactement la même chose que la retrouver au bon moment, l’adapter et réagir à une réponse inattendue.', 'فالتعرف على جملة بعد رؤيتها عدة مرات لا يتطلب تمامًا ما يتطلبه استحضارها في الوقت المناسب وتكييفها والتفاعل مع جواب غير متوقع.'],
      ['Amine garde donc ses révisions, mais ajoute chaque semaine une courte conversation et un récit enregistré sans texte préparé. Il compare ensuite ses productions à quelques semaines d’intervalle.', 'لذلك يحافظ أمين على مراجعاته، ويضيف كل أسبوع محادثة قصيرة وقصة يسجلها دون نص معدّ مسبقًا. ثم يقارن إنتاجه على فترات تفصل بينها بضعة أسابيع.'],
      ['Il observe des éléments concrets : arrive-t-il à clarifier un malentendu, à relier ses idées et à poursuivre malgré un mot manquant ? Ces indices complètent le temps passé sans le remplacer.', 'يرصد عناصر عملية: هل يستطيع توضيح سوء فهم وربط أفكاره والاستمرار رغم غياب كلمة؟ تكمل هذه المؤشرات الوقت المبذول دون أن تحل محله.'],
      ['Les chiffres retrouvent ainsi leur rôle d’outils de suivi. Ils l’aident à maintenir une habitude, tandis que des situations de communication variées donnent un sens à cette régularité et révèlent ce qui mérite encore du travail.', 'وهكذا تستعيد الأرقام دورها بوصفها أدوات للمتابعة. فهي تساعده على الحفاظ على العادة، بينما تمنح مواقف التواصل المتنوعة معنى لهذا الانتظام وتكشف ما يحتاج إلى مزيد من العمل.'],
    ],
    questions: [
      { prompt: 'Quelle distinction organise le passage ?', options: ['Entre effort inutile et absence d’effort.', 'Entre quantité d’activité et compétence mobilisable en situation.', 'Entre apprentissage avec et sans téléphone uniquement.'], answerIndex: 1, explanationAr: 'المحور هو اختلاف مقدار التدريب المسجل عن القدرة على استخدام اللغة في موقف حقيقي.' },
      { prompt: 'Pourquoi Amine conserve-t-il ses révisions ?', options: ['Parce qu’elles restent utiles, même si elles ne couvrent pas tous ses besoins.', 'Parce qu’elles garantissent seules la maîtrise orale.', 'Parce que parler n’a aucun intérêt.'], answerIndex: 0, explanationAr: 'يكمل المراجعات بممارسة إنتاج اللغة بدل اعتبارها كافية وحدها أو إلغائها بالكامل.' },
    ],
    chunks: [
      ['Il serait tentant d’en conclure que…', 'قد يكون من المغري استنتاج أن…', 'تقدّم استنتاجًا يبدو جذابًا قبل فحصه أو التحفظ عليه.'],
      ['Poursuivre malgré un mot manquant.', 'الاستمرار رغم عدم تذكر كلمة.', 'ركز على إيصال المعنى بإعادة الصياغة بدل التوقف التام.'],
      ['Ce qui mérite encore du travail.', 'ما لا يزال يستحق مزيدًا من العمل.', 'طريقة بناءة لتحديد مجال للتحسين دون إنكار التقدم.'],
    ],
    retell: { prompt: 'Explique le problème d’Amine et la manière dont il change son suivi.', scaffold: ['Malgré…, Amine…', 'La distinction essentielle est…', 'Il décide donc de…'], challenge: 'Décris un progrès réel dans une compétence, puis explique quel chiffre pourrait en donner une image incomplète.' },
    thinkingPrompt: 'Quelle situation concrète te ferait dire : «Je parle mieux français qu’avant» ?',
  },
].map(makeLesson);

export const LESSON_SOURCE = {
  origin: 'Original educational content written for Learn French.',
  levelNoticeFr: 'Niveaux indicatifs : ces activités ne constituent pas un test officiel du CECRL.',
  levelNoticeAr: 'المستويات إرشادية؛ هذه الأنشطة ليست اختبارًا رسميًا للإطار الأوروبي للغات.',
};

/** Deterministic rotation within the chosen level; dayIndex is zero-based. */
export function selectDailyLesson(level = 'A1', dayIndex = 0) {
  const matching = LESSONS.filter((lesson) => lesson.level === level);
  const available = matching.length ? matching : LESSONS.filter((lesson) => lesson.level === 'A1');
  const numericDay = Number(dayIndex);
  const index = Number.isFinite(numericDay) ? Math.max(0, Math.floor(numericDay)) : 0;
  return available[index % available.length];
}

export function getLesson(id) {
  return LESSONS.find((lesson) => lesson.id === id) ?? null;
}

/** Short repair exercises. These reveal a useful distinction, not a CEFR score. */
export const FOUNDATION_DRILLS = [
  {
    id: 'articles-1', skill: 'articles', level: 'A1',
    prompt: 'Je voudrais ___ café, s’il vous plaît.',
    options: ['un', 'une', 'des'], answerIndex: 0,
    explanationAr: 'نقول «un café» لأن café اسم مذكر مفرد. احفظ الاسم مع أداته.',
  },
  {
    id: 'articles-2', skill: 'articles', level: 'A1',
    prompt: 'Tu peux ouvrir ___ fenêtre de la cuisine ?',
    options: ['le', 'la', 'les'], answerIndex: 1,
    explanationAr: '«La fenêtre» مؤنث مفرد. نتحدث هنا عن نافذة معروفة ومحددة.',
  },
  {
    id: 'articles-3', skill: 'articles', level: 'A1',
    prompt: 'Le matin, je bois ___ eau.',
    options: ['du', 'de la', 'de l’'], answerIndex: 2,
    explanationAr: 'نقول «de l’eau»: كمية غير محددة، وeau تبدأ بصوت متحرك.',
  },
  {
    id: 'articles-4', skill: 'articles', level: 'A2',
    prompt: 'J’achète un kilo ___ pommes.',
    options: ['de', 'des', 'les'], answerIndex: 0,
    explanationAr: 'بعد تعبير الكمية نستعمل «de»: un kilo de pommes، beaucoup de pommes.',
  },
  {
    id: 'articles-5', skill: 'articles', level: 'A2',
    prompt: 'Samedi, nous allons ___ marché.',
    options: ['à le', 'au', 'aux'], answerIndex: 1,
    explanationAr: 'يندمج «à + le» في «au»: aller au marché. أما «à + les» فتصبح «aux».',
  },
  {
    id: 'articles-6', skill: 'articles', level: 'A2',
    prompt: 'Je préfère ___ thé au café, en général.',
    options: ['un', 'du', 'le'], answerIndex: 2,
    explanationAr: 'عند الحديث عن تفضيل عام نستعمل أداة التعريف: je préfère le thé، j’aime le café.',
  },
  {
    id: 'negation-1', skill: 'negation', level: 'A1',
    prompt: 'Choisis la phrase écrite correcte.',
    options: ['Je ne comprends pas.', 'Je pas comprends.', 'Je ne pas comprends.'], answerIndex: 0,
    explanationAr: 'في الصيغة المكتوبة المعيارية يأتي الفعل بين «ne» و«pas». قد تُحذف ne في الحديث العفوي.',
  },
  {
    id: 'negation-2', skill: 'negation', level: 'A2',
    prompt: 'Je mange du poisson, mais je ne mange pas ___ viande.',
    options: ['de la', 'de', 'la'], answerIndex: 1,
    explanationAr: 'بعد نفي كمية غير محددة تصبح «de la viande» عادةً «pas de viande».',
  },
  {
    id: 'negation-3', skill: 'negation', level: 'A2',
    prompt: 'Avant, je prenais le bus. Maintenant, j’y vais à pied : je ne prends ___ le bus.',
    options: ['jamais', 'rien', 'plus'], answerIndex: 2,
    explanationAr: '«Ne… plus» تعني «لم أعد»: كان الأمر يحدث سابقًا ثم توقف.',
  },
  {
    id: 'negation-4', skill: 'negation', level: 'A2',
    prompt: 'Tu as déjà visité Lyon ? — Non, je n’y suis ___ allé.',
    options: ['jamais', 'rien', 'personne'], answerIndex: 0,
    explanationAr: '«Ne… jamais» تعني «أبدًا». هنا ينفي المتحدث أن تكون الزيارة قد حدثت من قبل.',
  },
  {
    id: 'negation-5', skill: 'negation', level: 'A2',
    prompt: 'Tu as acheté quelque chose ? — Non, je n’ai ___ acheté.',
    options: ['personne', 'rien', 'aucune'], answerIndex: 1,
    explanationAr: '«Ne… rien» تعني «لا شيء». في هذا الزمن تأتي rien بين الفعل المساعد واسم المفعول.',
  },
  {
    id: 'negation-6', skill: 'negation', level: 'A2',
    prompt: 'La réunion n’a pas commencé. Nous attendons encore : elle n’a ___ commencé.',
    options: ['plus', 'jamais', 'pas encore'], answerIndex: 2,
    explanationAr: '«Ne… pas encore» تعني «ليس بعد»: نتوقع أن يبدأ الاجتماع لاحقًا.',
  },
  {
    id: 'past-1', skill: 'past', level: 'A2',
    prompt: 'Hier, j’___ acheté du pain.',
    options: ['ai', 'suis', 'avais été'], answerIndex: 0,
    explanationAr: 'الماضي المركب للفعل acheter: avoir في الحاضر + acheté. فنقول «j’ai acheté».',
  },
  {
    id: 'past-2', skill: 'past', level: 'A2',
    prompt: 'Hier, Sarah ___ arrivée à neuf heures.',
    options: ['a', 'est', 'va'], answerIndex: 1,
    explanationAr: 'يُصرّف arriver مع être: «elle est arrivée». تتوافق arrivée مع المؤنث Sarah.',
  },
  {
    id: 'past-3', skill: 'past', level: 'A2',
    prompt: 'Choisis la phrase qui raconte deux actions terminées hier.',
    options: ['J’arrive et je prépare le dîner.', 'Je vais arriver et préparer le dîner.', 'Je suis arrivé et j’ai préparé le dîner.'], answerIndex: 2,
    explanationAr: 'arriver يُستخدم هنا مع être، وpréparer مع avoir. المتحدث في الجملة بصيغة المذكر.',
  },
  {
    id: 'past-4', skill: 'past', level: 'B1',
    prompt: 'Quand j’étais enfant, je ___ souvent chez ma grand-mère.',
    options: ['passais', 'passe', 'vais passer'], answerIndex: 0,
    explanationAr: 'نستخدم imparfait لعادات الماضي: «je passais souvent». ليس حدثًا واحدًا محددًا.',
  },
  {
    id: 'past-5', skill: 'past', level: 'B1',
    prompt: 'Je préparais le dîner quand le téléphone ___.',
    options: ['sonne demain', 'a sonné', 'va sonner'], answerIndex: 1,
    explanationAr: '«Je préparais» يصف نشاطًا جارياً في الماضي، و«a sonné» حدثًا وقع خلاله.',
  },
  {
    id: 'past-6', skill: 'past', level: 'A2',
    prompt: 'Nous (deux femmes) sommes ___ à la gare.',
    options: ['arrivé', 'arrivés', 'arrivées'], answerIndex: 2,
    explanationAr: 'مع être يتوافق اسم المفعول مع الفاعل: جمع مؤنث ← arrivées.',
  },
  {
    id: 'pronouns-1', skill: 'pronouns', level: 'A2',
    prompt: 'Tu lis ce livre ? — Oui, je ___ lis.',
    options: ['le', 'lui', 'y'], answerIndex: 0,
    explanationAr: '«Ce livre» مفعول مباشر مذكر مفرد، فيُستبدل بـ «le» قبل الفعل.',
  },
  {
    id: 'pronouns-2', skill: 'pronouns', level: 'A2',
    prompt: 'Tu écris à Nora ? — Oui, je ___ écris.',
    options: ['la', 'lui', 'le'], answerIndex: 1,
    explanationAr: 'الفعل écrire à quelqu’un يستعمل مفعولًا غير مباشر. «À Nora» تصبح «lui»؛ الضمير نفسه للمذكر والمؤنث.',
  },
  {
    id: 'pronouns-3', skill: 'pronouns', level: 'A2',
    prompt: 'Tu vas au marché ? — Oui, j’___ vais.',
    options: ['en', 'le', 'y'], answerIndex: 2,
    explanationAr: '«Y» يحل هنا محل المكان «au marché». فنقول «j’y vais».',
  },
  {
    id: 'pronouns-4', skill: 'pronouns', level: 'A2',
    prompt: 'Tu veux du pain ? — Oui, j’___ veux.',
    options: ['en', 'y', 'lui'], answerIndex: 0,
    explanationAr: '«En» يحل هنا محل كمية غير محددة «du pain». فنقول «j’en veux».',
  },
  {
    id: 'pronouns-5', skill: 'pronouns', level: 'B1',
    prompt: 'Je téléphone à mes parents chaque dimanche. Je ___ téléphone le soir.',
    options: ['les', 'leur', 'eux'], answerIndex: 1,
    explanationAr: '«Téléphoner à» يحتاج مفعولًا غير مباشر. «À mes parents» جمع، فيُستبدل بـ «leur».',
  },
  {
    id: 'pronouns-6', skill: 'pronouns', level: 'B1',
    prompt: 'Il y a trois pommes. Tu en veux combien ? — J’en veux ___.',
    options: ['du pain', 'y', 'deux'], answerIndex: 2,
    explanationAr: 'عند استبدال اسم مع كمية بـ «en»، نحتفظ بالعدد: je veux deux pommes → j’en veux deux.',
  },
];

/** One exercise per skill before rotating; deterministic and free of network use. */
export function selectFoundationDrills(dayIndex = 0, count = 4) {
  const numericDay = Number(dayIndex);
  const day = Number.isFinite(numericDay) ? Math.max(0, Math.floor(numericDay)) : 0;
  const numericCount = Number(count);
  const size = Number.isFinite(numericCount) ? Math.min(24, Math.max(0, Math.floor(numericCount))) : 4;
  const skills = ['articles', 'negation', 'past', 'pronouns'];
  return Array.from({ length: size }, (_, index) => {
    const skill = skills[index % skills.length];
    const items = FOUNDATION_DRILLS.filter((item) => item.skill === skill);
    return items[(day + Math.floor(index / skills.length)) % items.length];
  });
}

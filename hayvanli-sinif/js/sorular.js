/* SORU BANKASI — 5. sınıf İngilizce, 1. dönem 2. sınav konuları (Theme 1 School Life, 2 Classroom Life, 3 Personal Life).
   Biçim: [tema, zorluk(1-3), soru, [DOĞRU, yanlış, yanlış, ...], açıklama, görsel]
   İlk seçenek HER ZAMAN doğru olandır; oyunda seçenekler karıştırılır. Soru eklemek için satır eklemek yeterli. */
var SORULAR = (function () {
  var DAISY = { t: 'metin', b: "Hello! I'm Daisy. I'm ten years old. I am British. My school is small but beautiful. There are twenty-four students in my class. Mr Green is our headmaster. Mrs White is our English teacher." };
  var DAISY2 = { t: 'metin', b: "I'm Daisy. I'm in the music club. We sing songs and play instruments on Thursdays. We must listen to our teacher. On 23rd April, we sing songs and dance together at school." };
  var CANDY = { t: 'metin', b: "My name is Candy. I am in the Sports Club. We play volleyball in the gym. Mr Adams is our coach. Mrs Wood is the librarian. Jane is in the Music Club. Mr Henry is our music teacher." };
  var OLIVIA = { t: 'metin', b: "Hello, my name is Olivia. I am twelve years old. I am from Spain. I am in the Science Club. Mr Daniel is our science teacher. My favourite place at school is the lab." };
  var MATEO = { t: 'metin', b: "Hi, I am Mateo. I am from Italy. I am eleven years old. I like playing football. I am in the Sports Club. Mr Donald is our coach. My favourite place at school is the gym." };
  var MERT = { t: 'metin', b: "Hi! I'm Mert. Our lessons start at 8:40 in the morning. We have six lessons every day. We have lunch at 12:30. My favourite day is Friday because we have PE and art lessons. School finishes at 3:20." };
  var ARDA = { t: 'metin', b: "Hi! I'm Arda. There are thirty students in my classroom. We have a computer, a smartboard and a big bookcase. There are some maps on the walls. I like my classroom because it is bright and comfortable." };
  var TABLO = { t: 'tablo' };
  function tahta(b) { return { t: 'tahta', b: b }; }
  function dij(s, y) { return { t: 'dijital', s: s, y: y }; }
  function kisi(ad, g) { return { t: 'kisi', ad: ad, g: g }; }
  var TOM = kisi('Tom', { model: 'percem', sac: '#d1491f', ten: '#f7cfb2', ust: '#ff9a3d', yaka: '#3f7fe0', gozluk: '#2b2140' });
  var CINDY = kisi('Cindy', { model: 'ikiKuyruk', sac: '#f6cf5a', ten: '#f9d6bd', ust: '#ffd23f', yaka: '#fff3c4' });
  var JANE = kisi('Jane', { model: 'uzunKivir', sac: '#33211f', ten: '#c98d63', ust: '#ffe08a', yaka: '#f3c64e', sus: [['bant', '#4aa8e0']] });
  var LUKE = kisi('Luke', { model: 'kisa', sac: '#231a1e', ten: '#e8b388', ust: '#4aa8e0', yaka: '#26527d', sus: [['sapka', '#2f5fa8']] });
  var AMY = kisi('Amy', { model: 'uzunDuz', sac: '#1f1a26', ten: '#f5cdae', ust: '#b08af0', yaka: '#6fd0e0', gozluk: '#e23d50' });
  function yer(k) { return { t: 'yer', k: k }; }

  var S = [
    /* ---------- THEME 1: SCHOOL LIFE ---------- */
    [1, 1, 'How old is Daisy?', ['Ten', 'Twelve', 'Eleven', 'Nine'], "Metinde: I'm ten years old.", DAISY],
    [1, 1, "How many students are there in Daisy's class?", ['Twenty-four', 'Thirty-four', 'Fourteen', 'Forty-two'], 'Metinde: There are twenty-four students in my class.', DAISY],
    [1, 1, 'Who is the headmaster?', ['Mr Green', 'Mrs White', 'Daisy', 'Mr Adams'], 'headmaster = okul müdürü. Mr Green is our headmaster.', DAISY],
    [1, 2, 'Where is Daisy from?', ['The UK', 'The USA', 'Spain', 'Italy'], 'British = Birleşik Krallık vatandaşı → the UK.', DAISY],
    [1, 3, 'Which sentence is true?', ["Daisy's school isn't big.", 'Daisy is from the USA.', 'Mr Green is the English teacher.', 'Mrs White is the headmistress.'], "Metinde: My school is small → isn't big.", DAISY],
    [1, 1, 'Which club is Daisy in?', ['The Music Club', 'The Sports Club', 'The Science Club', 'The Art Club'], "Metinde: I'm in the music club.", DAISY2],
    [1, 1, 'When is the Music Club?', ['On Thursdays', 'On Mondays', 'On Fridays', 'On Tuesdays'], 'Metinde: ... play instruments on Thursdays.', DAISY2],
    [1, 2, 'What do they do on 23rd April?', ['They sing songs and dance.', 'They play volleyball.', 'They read books.', 'They run in the gym.'], 'Metinde: On 23rd April, we sing songs and dance together.', DAISY2],
    [1, 1, 'Where do they play volleyball?', ['In the gym', 'In the library', 'In the music room', 'In the canteen'], 'gym = spor salonu. We play volleyball in the gym.', CANDY],
    [1, 1, 'Who is the librarian?', ['Mrs Wood', 'Mr Adams', 'Mr Henry', 'Jane'], 'librarian = kütüphane görevlisi. Mrs Wood is the librarian.', CANDY],
    [1, 2, 'Who is Mr Adams?', ['He is the coach.', 'He is the music teacher.', 'He is the librarian.', 'He is the headmaster.'], 'coach = antrenör. Mr Adams is our coach.', CANDY],
    [1, 2, 'Which club is Jane in?', ['The Music Club', 'The Sports Club', 'The Science Club', 'The Art Club'], 'Metinde: Jane is in the Music Club.', CANDY],
    [1, 2, 'Which word is a place?', ['gym', 'coach', 'librarian', 'teacher'], 'gym (spor salonu) bir yerdir; diğerleri kişidir.'],
    [1, 2, 'Which word is a person?', ['librarian', 'library', 'gym', 'music room'], 'librarian = kütüphane görevlisi (kişi), library = kütüphane (yer).'],
    [1, 1, 'How old is Olivia?', ['Twelve', 'Ten', 'Eleven', 'Twenty'], 'Metinde: I am twelve years old.', OLIVIA],
    [1, 1, 'Where is Olivia from?', ['Spain', 'Italy', 'England', 'Türkiye'], 'Metinde: I am from Spain.', OLIVIA],
    [1, 2, "What is Olivia's favourite place at school?", ['The lab', 'The gym', 'The library', 'The canteen'], 'Metinde: My favourite place at school is the lab.', OLIVIA],
    [1, 2, 'Olivia is from Spain. She is ___.', ['Spanish', 'Italian', 'British', 'Turkish'], 'Spain → Spanish'],
    [1, 1, 'What does Mateo like?', ['Playing football', 'Singing songs', 'Reading books', 'Dancing'], 'Metinde: I like playing football.', MATEO],
    [1, 1, "Who is Mateo's coach?", ['Mr Donald', 'Mr Daniel', 'Mr Green', 'Mr Adams'], 'Metinde: Mr Donald is our coach.', MATEO],
    [1, 1, 'How old is Mateo?', ['Eleven', 'Twelve', 'Ten', 'Seven'], 'Metinde: I am eleven years old.', MATEO],
    [1, 2, 'Mateo is from Italy. He is ___.', ['Italian', 'Spanish', 'French', 'German'], 'Italy → Italian'],
    [1, 1, "I'm from Türkiye. I'm ___.", ['Turkish', 'Italian', 'British', 'Spanish'], 'Türkiye → Turkish'],
    [1, 2, 'She is from Germany. She is ___.', ['German', 'French', 'British', 'Italian'], 'Germany → German'],

    [1, 1, 'My name ___ Lisa.', ['is', 'are', 'am'], 'My name = it → is'],
    [1, 1, 'I ___ a fifth-grade student.', ['am', 'is', 'are'], 'I → am'],
    [1, 1, 'My school ___ very big and beautiful.', ['is', 'are', 'am'], 'My school = it → is'],
    [1, 1, 'My friends ___ very friendly.', ['are', 'is', 'am'], 'My friends = they → are'],
    [1, 1, 'Our English teacher ___ Mrs Brown.', ['is', 'are', 'am'], 'Our teacher = she → is'],
    [1, 1, 'She ___ very kind and helpful.', ['is', 'are', 'am'], 'She → is'],
    [1, 1, 'We ___ good students.', ['are', 'is', 'am'], 'We → are'],
    [1, 2, 'My favourite lessons ___ English and Maths.', ['are', 'is', 'am'], 'My favourite lessons = they → are (çoğul)'],
    [1, 2, 'Tom and I ___ in the same class.', ['are', 'am', 'is'], 'Tom and I = we → are'],
    [1, 2, '___ your teacher funny?', ['Is', 'Are', 'Am'], 'your teacher = he/she → Is ...?'],
    [1, 2, '___ they in the Music Club?', ['Are', 'Is', 'Am'], 'they → Are ...?'],
    [1, 2, "Mr Green ___ the English teacher. He's the headmaster.", ["isn't", "aren't", "am not"], "Mr Green = he → isn't (is not)"],
    [1, 2, "'Are you a student?' 'Yes, I ___.'", ['am', 'are', 'is'], 'Kısa cevap: Yes, I am.'],

    [1, 1, 'We ___ run in the corridors.', ["mustn't", 'must', "are"], "Yasak olan şeyler için mustn't kullanılır.", tahta("Don't run in the corridors.")],
    [1, 1, 'We ___ be quiet in the library.', ['must', "mustn't", "aren't"], 'Yapılması zorunlu olan şeyler için must kullanılır.', tahta('Be quiet in the library.')],
    [1, 1, 'We ___ eat in the classroom.', ["mustn't", 'must', 'are'], "Don't eat → mustn't eat (yasak)", tahta("Don't eat in the classroom.")],
    [1, 1, 'We ___ raise our hands before speaking.', ['must', "mustn't", "aren't"], 'raise your hand = parmak kaldır → must (kural)', tahta('Raise your hand before speaking.')],
    [1, 1, 'We ___ fight with our friends.', ["mustn't", 'must', 'are'], "Don't fight → mustn't fight (yasak)", tahta("Don't fight with your friends.")],
    [1, 2, 'Which one is a good school rule?', ['We must listen to our teacher.', 'We must run in the classroom.', "We mustn't do our homework.", 'We must shout in the library.'], 'Öğretmenimizi dinlemeliyiz: We must listen to our teacher.'],
    [1, 2, 'We must ___ in the library.', ['be quiet', 'shout', 'eat', 'play football'], 'be quiet = sessiz ol'],
    [1, 2, "We mustn't ___ in the corridors.", ['run', 'walk slowly', 'be kind', 'say hello'], 'Koridorda koşmak yasaktır: run'],
    [1, 2, "'Don't be late!' means: You ___ be late.", ["mustn't", 'must', "aren't"], "Don't ... = mustn't ... (yasak)"],
    [1, 3, 'Which sentence is correct?', ["We mustn't eat in class.", "We mustn't to eat in class.", "We don't must eat in class.", "We mustn't eating in class."], "mustn't + yalın fiil: mustn't eat"],
    [1, 3, 'We ___ shout in the library. We ___ be quiet.', ["mustn't / must", "must / mustn't", 'must / must', "mustn't / mustn't"], 'Bağırmak yasak, sessiz olmak zorunlu.'],

    [1, 1, 'We do experiments in the ___.', ['Science Club', 'Music Club', 'Art Club', 'Sports Club'], 'experiment = deney → Science Club'],
    [1, 1, 'We paint pictures in the ___.', ['Art Club', 'Music Club', 'Sports Club', 'Science Club'], 'paint pictures = resim yapmak → Art Club'],
    [1, 1, 'We sing songs in the ___.', ['music room', 'gym', 'lab', 'library'], 'sing songs = şarkı söylemek → music room'],
    [1, 1, 'We read and borrow books in the ___.', ['library', 'gym', 'canteen', 'playground'], 'library = kütüphane'],
    [1, 1, 'We have lunch in the ___.', ['canteen', 'lab', 'library', 'gym'], 'canteen = kantin / yemekhane'],
    [1, 1, 'We play games in the ___ at break time.', ['playground', 'lab', 'library', 'bookcase'], 'playground = okul bahçesi, oyun alanı'],
    [1, 2, 'A ___ works in the library.', ['librarian', 'coach', 'headmaster', 'nurse'], 'librarian = kütüphane görevlisi'],

    [1, 2, 'Science is at 11:00 on ___.', ['Monday', 'Tuesday', 'Wednesday', 'Friday'], 'Tabloda 11:00 satırında Science, Monday sütunundadır.', TABLO],
    [1, 2, 'There are ___ Art lessons a week.', ['three', 'two', 'four', 'five'], 'Art: Wednesday, Thursday, Friday → three', TABLO],
    [1, 2, 'The first lesson is English on ___.', ['Tuesday', 'Monday', 'Thursday', 'Friday'], '09:00 satırında English, Tuesday sütunundadır.', TABLO],
    [1, 3, 'Social Studies starts at ___ on Friday.', ["nine o'clock", "ten o'clock", "eleven o'clock", "one o'clock"], "Friday ilk ders 09:00 → nine o'clock", TABLO],
    [1, 3, 'There are P.E lessons on ___.', ['Monday and Thursday', 'Tuesday and Friday', 'Monday and Wednesday', 'Wednesday and Thursday'], 'P.E: Monday 12:00 ve Thursday 12:00', TABLO],
    [1, 2, 'What is the last lesson on Friday?', ['English', 'Maths', 'Art', 'Music'], 'last = son. Friday 13:00 → English', TABLO],
    [1, 2, 'What time is Music on Tuesday?', ['12:00', '10:00', '09:00', '13:00'], 'Tuesday sütununda Music 12:00 satırındadır.', TABLO],
    [1, 3, 'How many Maths lessons are there in a week?', ['four', 'three', 'five', 'two'], 'Maths: Monday, Tuesday, Wednesday, Friday → four', TABLO],
    [1, 2, 'Which lesson is at 10:00 on Wednesday?', ['IT', 'Science', 'Maths', 'Art'], 'Wednesday 10:00 → IT', TABLO],
    [1, 3, 'On which day is there no Science lesson?', ['Friday', 'Monday', 'Tuesday', 'Thursday'], 'Friday sütununda Science yok.', TABLO],

    /* ---------- THEME 2: CLASSROOM LIFE ---------- */
    [2, 1, 'There ___ eight desks in the classroom.', ['are', 'is', 'am'], 'eight desks (çoğul) → There are'],
    [2, 1, 'There ___ a board on the wall.', ['is', 'are', 'am'], 'a board (tekil) → There is'],
    [2, 1, 'There ___ nine chairs in the classroom.', ['are', 'is', 'am'], 'nine chairs (çoğul) → There are'],
    [2, 1, 'There ___ a clock on the wall.', ['is', 'are', 'am'], 'a clock (tekil) → There is'],
    [2, 1, 'There ___ posters near the board.', ['are', 'is', 'am'], 'posters (çoğul) → There are'],
    [2, 1, "There ___ a teacher's desk in front of the window.", ['is', 'are', 'am'], "a teacher's desk (tekil) → There is"],
    [2, 2, '___ there a computer in your classroom?', ['Is', 'Are', 'Am'], 'a computer (tekil) → Is there ...?'],
    [2, 2, '___ there any maps on the wall?', ['Are', 'Is', 'Am'], 'maps (çoğul) → Are there ...?'],
    [2, 2, 'There ___ any maps on the wall.', ["aren't", "isn't", 'am not'], "maps (çoğul) + any → There aren't"],
    [2, 2, "'Is there a smartboard in your classroom?' 'Yes, there ___.'", ['is', 'are', "isn't"], 'Kısa cevap: Yes, there is.'],
    [2, 2, 'How many ___ are there in the classroom?', ['chairs', 'chair', 'board', 'clock'], 'How many + çoğul isim → chairs'],
    [2, 2, 'There is a ___ in the classroom.', ['bookcase', 'maps', 'desks', 'students'], 'There is a + tekil isim → bookcase'],
    [2, 2, 'There are some ___ on the wall.', ['maps', 'map', 'clock', 'board'], 'There are some + çoğul isim → maps'],
    [2, 3, 'Which sentence is correct?', ['There are twenty classrooms.', 'There is twenty classrooms.', 'There are twenty classroom.', 'There twenty classrooms are.'], 'twenty + çoğul isim → There are twenty classrooms.'],
    [2, 1, 'The ball is ___ the desk.', ['on', 'under', 'in', 'between'], 'on = üstünde', yer('on')],
    [2, 1, 'The ball is ___ the desk.', ['under', 'on', 'in', 'between'], 'under = altında', yer('under')],
    [2, 2, 'The ball is ___ the desks.', ['between', 'under', 'on', 'in'], 'between = (iki şeyin) arasında', yer('between')],
    [2, 2, 'The ball is ___ the desk.', ['next to', 'under', 'on', 'between'], 'next to = yanında', yer('next')],
    [2, 1, 'The teacher writes on the ___.', ['board', 'bin', 'clock', 'window'], 'board = tahta'],
    [2, 1, 'We put rubbish in the ___.', ['bin', 'bookcase', 'desk', 'board'], 'rubbish = çöp → bin (çöp kutusu)'],
    [2, 1, 'We can see the time on the ___.', ['clock', 'map', 'poster', 'chair'], 'clock = duvar saati'],
    [2, 1, 'We put our books in the ___.', ['bookcase', 'clock', 'window', 'bin'], 'bookcase = kitaplık'],
    [2, 2, 'We can see countries on a ___.', ['map', 'clock', 'bin', 'chair'], 'map = harita'],
    [2, 1, 'We sit on a ___.', ['chair', 'clock', 'board', 'map'], 'chair = sandalye'],
    [2, 1, 'How many lessons does Mert have every day?', ['Six', 'Seven', 'Five', 'Eight'], 'Metinde: We have six lessons every day.', MERT],
    [2, 1, "What is Mert's favourite day?", ['Friday', 'Monday', 'Thursday', 'Sunday'], 'Metinde: My favourite day is Friday.', MERT],
    [2, 2, 'What time does Mert have lunch?', ['At half past twelve', 'At half past two', "At twelve o'clock", 'At quarter past twelve'], '12:30 → half past twelve', MERT],
    [2, 2, "What time does Mert's school finish?", ['At twenty past three', 'At twenty to three', 'At half past twelve', 'At twenty past two'], '3:20 → twenty past three', MERT],
    [2, 3, "What time do Mert's lessons start?", ['At twenty to nine', 'At twenty past eight', 'At twenty to eight', 'At ten to nine'], '8:40 → twenty to nine (dokuza yirmi var)', MERT],
    [2, 3, 'Why does Mert like Fridays?', ['Because he has PE and art.', 'Because school finishes early.', 'Because he has six lessons.', 'Because he has lunch at 12:30.'], '... because we have PE and art lessons.', MERT],
    [2, 1, "How many students are there in Arda's classroom?", ['Thirty', 'Thirteen', 'Forty', 'Twenty'], 'Metinde: There are thirty students in my classroom.', ARDA],
    [2, 2, "What is on the walls in Arda's classroom?", ['Some maps', 'Some photos', 'Some flags', 'Some clocks'], 'Metinde: There are some maps on the walls.', ARDA],
    [2, 3, 'Why does Arda like the classroom?', ['Because it is bright and comfortable.', 'Because it is big and quiet.', 'Because it is new and tidy.', 'Because it is small and warm.'], '... because it is bright and comfortable.', ARDA],
    [2, 2, 'Twenty plus twelve is ___.', ['thirty-two', 'twenty-two', 'forty-two', 'thirty'], '20 + 12 = 32 → thirty-two'],
    [2, 2, 'Forty plus five is ___.', ['forty-five', 'fourteen', 'fifty-four', 'fifty'], '40 + 5 = 45 → forty-five'],
    [2, 3, 'One hundred minus thirty is ___.', ['seventy', 'seventeen', 'sixty', 'eighty'], '100 − 30 = 70 → seventy'],
    [2, 2, 'ninety-eight, ninety-nine, ___', ['one hundred', 'ninety-ten', 'ninety', 'eighty-nine'], '99’dan sonra 100 gelir: one hundred'],

    /* ---------- THEME 3: PERSONAL LIFE ---------- */
    [3, 1, 'Tom has ___ hair.', ['red', 'blonde', 'black', 'grey'], 'red hair = kızıl saç', TOM],
    [3, 1, 'Tom has ___.', ['glasses', 'a beard', 'a moustache', 'long hair'], 'glasses = gözlük', TOM],
    [3, 1, 'Cindy has ___ hair.', ['blonde', 'dark', 'red', 'short'], 'blonde hair = sarı saç', CINDY],
    [3, 2, 'Jane has ___ hair.', ['curly', 'straight', 'blonde', 'red'], 'curly hair = kıvırcık saç', JANE],
    [3, 1, 'Luke always wears a ___.', ['cap', 'dress', 'scarf', 'skirt'], 'cap = şapka (siperlikli)', LUKE],
    [3, 2, 'Amy has ___ hair.', ['long and straight', 'short and curly', 'short and blonde', 'long and curly'], 'long = uzun, straight = düz', AMY],
    [3, 2, 'She ___ long hair.', ['has', 'have', 'is'], 'She → has (sahip olmak)'],
    [3, 2, 'He ___ tall.', ['is', 'has', 'are'], 'tall bir sıfattır → He is tall.'],
    [3, 2, 'I ___ brown eyes.', ['have', 'has', 'am'], 'I → have'],
    [3, 3, 'Which sentence is correct?', ['She has blue eyes.', 'She have blue eyes.', 'She is blue eyes.', 'She haves blue eyes.'], 'She → has'],
    [3, 3, '___ he have glasses?', ['Does', 'Do', 'Is', 'Has'], 'he + have → Does he have ...?'],
    [3, 2, "My brother isn't short. He is ___.", ['tall', 'slim', 'young', 'old'], 'short (kısa) ↔ tall (uzun)'],

    [3, 1, 'I have a jacket. ___ jacket is green.', ['My', 'Your', 'His', 'Her'], 'I → my (benim)'],
    [3, 1, 'This is Amy. These are ___ glasses.', ['her', 'his', 'my', 'your'], 'Amy = she → her', AMY],
    [3, 1, 'Kevin is tall. ___ hair is dark and curly.', ['His', 'Her', 'My', 'Your'], 'Kevin = he → his'],
    [3, 2, 'You are handsome. ___ face is round.', ['Your', 'My', 'His', 'Her'], 'you → your (senin)'],
    [3, 2, 'I am wearing a dress. ___ dress is yellow.', ['My', 'Her', 'Your', 'His'], 'I → my (benim)'],
    [3, 2, 'We have a big classroom. ___ classroom is bright.', ['Our', 'Their', 'Her', 'His'], 'we → our (bizim)'],
    [3, 2, 'They have a dog. ___ dog is small.', ['Their', 'Our', 'His', 'My'], 'they → their (onların)'],
    [3, 2, 'This is my mother. ___ name is Emma.', ['Her', 'She', 'His', 'He'], 'my mother = she → her name'],

    [3, 1, 'Ela wakes up at ___.', ['half past six', 'half past seven', 'half past five', "six o'clock"], '06:30 → half past six', dij('06:30', 'wake up')],
    [3, 1, 'She has breakfast at ___.', ["seven o'clock", "eight o'clock", 'half past seven', "six o'clock"], "07:00 → seven o'clock", dij('07:00', 'have breakfast')],
    [3, 1, 'Ashley goes to school at ___.', ['half past eight', 'half past nine', "eight o'clock", 'quarter past eight'], '08:30 → half past eight', dij('08:30', 'go to school')],
    [3, 2, 'Tom comes home at ___.', ["three o'clock", "five o'clock", 'half past two', "four o'clock"], "15:00 → three o'clock", dij('15:00', 'come home')],
    [3, 1, 'Kevin does his homework at ___.', ['half past four', 'half past five', "four o'clock", 'quarter to four'], '04:30 → half past four', dij('04:30', 'do homework')],
    [3, 2, 'They have dinner at ___.', ["seven o'clock", "nine o'clock", 'half past six', "six o'clock"], "19:00 → seven o'clock", dij('19:00', 'have dinner')],
    [3, 3, 'Tony watches TV at ___.', ['half past eight', 'half past ten', "eight o'clock", 'half past six'], '20:30 → half past eight', dij('20:30', 'watch TV')],
    [3, 2, 'Sue goes to bed at ___.', ["ten o'clock", "twelve o'clock", "nine o'clock", 'half past ten'], "22:00 → ten o'clock", dij('22:00', 'go to bed')],
    [3, 1, 'I ___ at seven in the morning.', ['wake up', 'go to bed', 'have dinner', 'come home from school'], 'wake up = uyanmak'],
    [3, 1, 'I ___ my teeth every morning.', ['brush', 'read', 'do', 'have'], 'brush my teeth = dişlerimi fırçalamak'],
    [3, 1, 'I ___ my homework after school.', ['do', 'make', 'go', 'play'], 'do homework = ödev yapmak'],
    [3, 1, 'We ___ breakfast in the morning.', ['have', 'go', 'do', 'play'], 'have breakfast = kahvaltı yapmak'],
    [3, 1, "She goes to ___ at ten o'clock at night.", ['bed', 'school', 'breakfast', 'the library'], 'go to bed = yatmak'],
    [3, 2, 'I ___ dressed and go to school.', ['get', 'have', 'do', 'make'], 'get dressed = giyinmek'],

    [3, 1, 'We never ___ to bed late.', ['go', 'goes', 'going'], 'We → go (ek almaz)'],
    [3, 1, 'I sometimes ___ TV.', ['watch', 'watches', 'watching'], 'I → watch (ek almaz)'],
    [3, 1, 'You never ___ junk food.', ['eat', 'eats', 'eating'], 'You → eat (ek almaz)'],
    [3, 1, 'We always ___ to school.', ['go', 'goes', 'going'], 'We → go (ek almaz)'],
    [3, 2, 'Lisa always ___ up at 7:00.', ['wakes', 'wake', 'waking'], 'Lisa = she → wakes (-s takısı)'],
    [3, 2, 'Thomas usually ___ breakfast at home.', ['has', 'have', 'having'], 'Thomas = he → has'],
    [3, 2, "We ___ dinner at home.", ["don't have", "doesn't have", 'not have', "aren't have"], "We → don't + yalın fiil"],
    [3, 2, 'My sister ___ TV in the evening.', ['watches', 'watch', 'watching'], 'My sister = she → watches (-es takısı)'],
    [3, 2, 'He ___ to school by bus.', ['goes', 'go', 'going'], 'He → goes (-es takısı)'],
    [3, 2, 'I ___ eat junk food. (0%)', ['never', 'always', 'usually', 'sometimes'], 'never = asla (%0)'],
    [3, 2, 'I ___ brush my teeth. (100%)', ['always', 'never', 'sometimes', 'usually'], 'always = her zaman (%100)'],
    [3, 3, 'She ___ get up early on Sundays.', ["doesn't", "don't", "isn't"], "She → doesn't + yalın fiil"],
    [3, 3, '___ you go to school on Saturdays?', ['Do', 'Does', 'Are'], 'you → Do ...?'],
    [3, 3, 'What time ___ your father get up?', ['does', 'do', 'is'], 'your father = he → does'],
    [3, 3, "She doesn't ___ junk food.", ['eat', 'eats', 'eating'], "doesn't + yalın fiil → eat"],
    [3, 3, 'He ___ his homework every day.', ['does', 'do', 'doing', 'dos'], 'He → does'],
    [3, 3, 'Which sentence is correct?', ['I always get up early.', 'I get always up early.', 'I am always get up early.', 'I always gets up early.'], 'Sıklık zarfı fiilden önce gelir: always get up'],

    [3, 2, "You don't play the piano, ___?", ['do you', "don't you", 'does he', 'are you'], "Olumsuz cümle (don't) → olumlu tag: do you?"],
    [3, 2, "She doesn't get up early, ___?", ['does she', "doesn't she", 'do you', 'is she'], "Olumsuz cümle (doesn't) → olumlu tag: does she?"],
    [3, 2, 'We go to school every day, ___?', ["don't we", 'do we', "doesn't he", "aren't we"], "Olumlu cümle → olumsuz tag: don't we?"],
    [3, 2, 'They watch TV every day, ___?', ["don't they", 'do they', "doesn't she", "aren't they"], "Olumlu cümle → olumsuz tag: don't they?"],
    [3, 3, 'He likes pizza, ___?', ["doesn't he", 'does he', "don't he", "isn't he"], "He likes (olumlu) → doesn't he?"],
    [3, 3, 'I go to bed late, ___?', ["don't I", 'do I', "doesn't I", 'am I'], "I go (olumlu) → don't I?"],
    [3, 3, 'She plays tennis, ___?', ["doesn't she", 'does she', "isn't she", "don't she"], "She plays (olumlu) → doesn't she?"],
    [3, 3, "Your brother doesn't eat fish, ___?", ['does he', "doesn't he", 'do you', 'is he'], "doesn't (olumsuz) → does he?"],
    [3, 3, "They don't live in Ankara, ___?", ['do they', "don't they", 'does he', 'are they'], "don't (olumsuz) → do they?"],
    [3, 3, 'Ela goes to bed early, ___?', ["doesn't she", 'does she', "isn't she", "don't they"], "Ela goes (olumlu) → doesn't she?"]
  ].map(function (q, i) { return { id: 's' + i, tema: q[0], zor: q[1], q: q[2], o: q[3], n: q[4], v: q[5] || null }; });

  /* ---- Sayılar ve saatler: aynı kalıptan üretilen sorular ---- */
  var BIR = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var ON = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function sayi(n) { return n < 20 ? BIR[n] : ON[Math.floor(n / 10)] + (n % 10 ? '-' + BIR[n % 10] : ''); }
  function ekle(list, x) { if (list.indexOf(x) < 0) list.push(x); }
  [56, 32, 45, 63, 89, 27, 74, 98, 41, 36].forEach(function (n) {
    var o = []; [n, (n % 10) * 10 + Math.floor(n / 10), n > 89 ? n - 10 : n + 10, n % 10 === 9 ? n - 1 : n + 1].forEach(function (k) { ekle(o, sayi(k)); });
    S.push({ id: 'n' + n, tema: 2, zor: 1, q: 'What number is this?', o: o, n: n + ' → ' + sayi(n), v: { t: 'sayi', n: n } });
  });
  [[70, 17, 60, 7], [30, 13, 40, 3], [50, 15, 60, 5], [18, 80, 8, 28], [90, 19, 9, 80]].forEach(function (a) {
    S.push({ id: 'n' + a[0], tema: 2, zor: 1, q: 'What number is this?', o: a.map(sayi), n: a[0] + ' → ' + sayi(a[0]), v: { t: 'sayi', n: a[0] } });
  });
  function saat(h, m) {
    var s = (h % 12) + 1, D = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five' };
    if (m === 0) return BIR[h] + " o'clock"; if (m === 30) return 'half past ' + BIR[h];
    return m < 30 ? D[m] + ' past ' + BIR[h] : D[60 - m] + ' to ' + BIR[s];
  }
  function mod12(h) { return (h + 11) % 12 + 1; }
  [[3, 0, 1], [8, 0, 1], [11, 0, 1], [6, 0, 1], [9, 30, 1], [2, 30, 1], [7, 30, 1], [10, 30, 1], [12, 15, 2], [4, 45, 2], [5, 15, 2], [1, 45, 2], [8, 15, 2], [10, 45, 2],
    [6, 10, 2], [3, 20, 2], [7, 5, 2], [9, 50, 3], [2, 40, 3], [11, 35, 3], [5, 55, 3], [8, 25, 3], [12, 50, 3]].forEach(function (a) {
    var h = a[0], m = a[1], o = [saat(h, m)], c;
    if (m === 0) c = [saat(mod12(h + 1), 0), saat(h, 30), saat(mod12(h - 1), 0)];
    else if (m === 30) c = [saat(mod12(h + 1), 30), saat(h, 0), saat(mod12(h - 1), 30)];
    else c = [m < 30 ? saat(mod12(h - 1), 60 - m) : saat(mod12(h + 1), 60 - m), m < 30 ? saat(h, 60 - m) : saat(h, 60 - m), saat(mod12(h + (m < 30 ? 1 : -1)), m)];
    c.forEach(function (x) { ekle(o, x); });
    var not = m === 0 ? "Yelkovan 12'de → o'clock" : m === 30 ? "Yelkovan 6'da → half past (buçuk)" : m < 30 ? "Yelkovan sağ yarıda → past (geçiyor)" : "Yelkovan sol yarıda → to (var); bir sonraki saat söylenir";
    S.push({ id: 'c' + h + '_' + m, tema: 2, zor: a[2], q: "What's the time?", o: o.map(function (x) { return "It's " + x + '.'; }), n: not, v: { t: 'saat', h: h, m: m } });
  });
  S.saatYaz = saat; S.sayiYaz = sayi;
  return S;
})();

/* Tur zorluğuna uygun, daha önce sorulmamış, temaları dönüşümlü soru seçer. */
function soruSec(zor, kullanilan, sonTema, rng) {
  rng = rng || Math.random;
  var bos = SORULAR.filter(function (q) { return kullanilan.indexOf(q.id) < 0; });
  if (!bos.length) { kullanilan.length = 0; bos = SORULAR.slice(); }
  var en = Infinity, aday = [];
  bos.forEach(function (q) { var p = Math.abs(q.zor - zor) * 10 + (q.tema === sonTema ? 3 : 0); if (p < en) { en = p; aday = []; } if (p === en) aday.push(q); });
  var q = aday[Math.floor(rng() * aday.length)]; kullanilan.push(q.id); return q;
}
if (typeof module !== 'undefined') module.exports = { SORULAR: SORULAR, soruSec: soruSec };

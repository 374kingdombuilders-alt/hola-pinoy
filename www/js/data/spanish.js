/*
 * Spanish course content.
 * Word tuple: [spanish, english, filipino, pronunciation, cognate?]
 *   cognate = the Filipino word that came from Spanish ("Kilala mo na!"),
 *   shown as a badge so learners see how much they already know.
 * Sentence: { es, en, fil } - used for "build the sentence" exercises.
 */
window.COURSES = window.COURSES || {};

window.COURSES.es = {
  id: 'es',
  name: 'Español',
  nameEn: 'Spanish',
  ttsLang: 'es-ES',
  units: [
    {
      id: 'saludos',
      title: 'Saludos',
      en: 'Greetings', fil: 'Mga Pagbati',
      icon: 'hand',
      tip: {
        en: '"Kumusta" comes from the Spanish "¿Cómo está?". Questions in Spanish start with an upside-down ¿ and exclamations with ¡.',
        fil: 'Ang "Kumusta" ay galing sa Espanyol na "¿Cómo está?". Ang tanong sa Espanyol ay nagsisimula sa baligtad na ¿ at ang padamdam sa ¡.'
      },
      words: [
        ['hola', 'hello', 'kumusta / hello', 'OH-lah'],
        ['buenos días', 'good morning', 'magandang umaga', 'BWEH-nohs DEE-ahs'],
        ['buenas tardes', 'good afternoon', 'magandang hapon', 'BWEH-nahs TAR-dehs'],
        ['buenas noches', 'good evening / good night', 'magandang gabi', 'BWEH-nahs NOH-chehs', 'Noche Buena'],
        ['adiós', 'goodbye', 'paalam', 'ah-DYOHS', 'adyos'],
        ['gracias', 'thank you', 'salamat', 'GRAH-syahs'],
        ['por favor', 'please', 'pakiusap', 'por fah-VOR'],
        ['de nada', "you're welcome", 'walang anuman', 'deh NAH-dah'],
        ['¿cómo estás?', 'how are you?', 'kumusta ka?', 'KOH-moh ehs-TAHS', 'kumusta'],
        ['bien', 'fine / well', 'mabuti', 'byehn'],
        ['lo siento', "I'm sorry", 'pasensya na', 'loh SYEHN-toh'],
        ['mucho gusto', 'nice to meet you', 'ikinagagalak kitang makilala', 'MOO-choh GOOS-toh', 'gusto']
      ],
      sentences: [
        { es: 'Hola, ¿cómo estás?', en: 'Hello, how are you?', fil: 'Hello, kumusta ka?' },
        { es: 'Muy bien, gracias', en: 'Very well, thank you', fil: 'Mabuting-mabuti, salamat' },
        { es: 'Buenos días, señora', en: 'Good morning, ma\'am', fil: 'Magandang umaga po, ginang' }
      ]
    },
    {
      id: 'numeros',
      title: 'Números',
      en: 'Numbers', fil: 'Mga Numero',
      icon: 'hash',
      tip: {
        en: 'You already use Spanish numbers when telling time ("alas-tres") and with money ("singko pesos"). Now learn to say them the Spanish way!',
        fil: 'Gamit mo na ang numerong Espanyol sa oras ("alas-tres") at sa pera ("singko pesos"). Ngayon, bigkasin natin sila nang tama!'
      },
      words: [
        ['uno', 'one', 'isa', 'OO-noh', 'uno'],
        ['dos', 'two', 'dalawa', 'dohs', 'alas-dos'],
        ['tres', 'three', 'tatlo', 'trehs', 'alas-tres'],
        ['cuatro', 'four', 'apat', 'KWAH-troh', 'kuwatro'],
        ['cinco', 'five', 'lima', 'SEEN-koh', 'singko'],
        ['seis', 'six', 'anim', 'sayss', 'sais'],
        ['siete', 'seven', 'pito', 'SYEH-teh', 'siyete'],
        ['ocho', 'eight', 'walo', 'OH-choh', 'otso'],
        ['nueve', 'nine', 'siyam', 'NWEH-veh', 'nuwebe'],
        ['diez', 'ten', 'sampu', 'dyehs', 'diyes']
      ],
      sentences: [
        { es: 'Tengo dos hermanos', en: 'I have two siblings', fil: 'May dalawa akong kapatid' },
        { es: 'Son las tres', en: 'It is three o\'clock', fil: 'Alas-tres na' }
      ]
    },
    {
      id: 'familia',
      title: 'La familia',
      en: 'Family', fil: 'Pamilya',
      icon: 'users',
      tip: {
        en: 'Spanish nouns have gender: words for males usually end in -o (hermano), for females in -a (hermana). Sound familiar? Tito/tita, lolo/lola!',
        fil: 'May kasarian ang mga pangngalan sa Espanyol: -o para sa lalaki (hermano), -a para sa babae (hermana). Pamilyar ba? Tito/tita, lolo/lola!'
      },
      words: [
        ['la familia', 'the family', 'ang pamilya', 'lah fah-MEE-lyah', 'pamilya'],
        ['la madre', 'the mother', 'ang nanay / ina', 'lah MAH-dreh', 'madre de cacao'],
        ['el padre', 'the father', 'ang tatay / ama', 'ehl PAH-dreh', 'padre (pari)'],
        ['el hermano', 'the brother', 'ang kapatid na lalaki', 'ehl ehr-MAH-noh'],
        ['la hermana', 'the sister', 'ang kapatid na babae', 'lah ehr-MAH-nah'],
        ['el abuelo', 'the grandfather', 'ang lolo', 'ehl ah-BWEH-loh', 'lolo'],
        ['la abuela', 'the grandmother', 'ang lola', 'lah ah-BWEH-lah', 'lola'],
        ['el tío', 'the uncle', 'ang tito / tiyo', 'ehl TEE-oh', 'tiyo'],
        ['la tía', 'the aunt', 'ang tita / tiya', 'lah TEE-ah', 'tiya'],
        ['el hijo', 'the son', 'ang anak na lalaki', 'ehl EE-hoh', 'iho'],
        ['la hija', 'the daughter', 'ang anak na babae', 'lah EE-hah', 'iha'],
        ['el primo', 'the cousin', 'ang pinsan', 'ehl PREE-moh']
      ],
      sentences: [
        { es: 'Mi madre es muy buena', en: 'My mother is very kind', fil: 'Napakabait ng nanay ko' },
        { es: 'Tengo una hermana', en: 'I have a sister', fil: 'May kapatid akong babae' },
        { es: 'El abuelo come pan', en: 'Grandpa eats bread', fil: 'Kumakain ng tinapay si lolo' }
      ]
    },
    {
      id: 'casa',
      title: 'La casa',
      en: 'At Home', fil: 'Sa Bahay',
      icon: 'home',
      tip: {
        en: 'Many Filipino household words are Spanish: mesa, silya, kutsara, tinidor, baso, plato, kusina. "El" = the (masculine), "la" = the (feminine).',
        fil: 'Maraming salita sa bahay ay galing Espanyol: mesa, silya, kutsara, tinidor, baso, plato, kusina. Ang "el" at "la" ay parang "ang".'
      },
      words: [
        ['la casa', 'the house', 'ang bahay', 'lah KAH-sah'],
        ['la mesa', 'the table', 'ang mesa', 'lah MEH-sah', 'mesa'],
        ['la silla', 'the chair', 'ang silya / upuan', 'lah SEE-yah', 'silya'],
        ['la ventana', 'the window', 'ang bintana', 'lah vehn-TAH-nah', 'bintana'],
        ['la cama', 'the bed', 'ang kama', 'lah KAH-mah', 'kama'],
        ['la cocina', 'the kitchen', 'ang kusina', 'lah koh-SEE-nah', 'kusina'],
        ['la cuchara', 'the spoon', 'ang kutsara', 'lah koo-CHAH-rah', 'kutsara'],
        ['el tenedor', 'the fork', 'ang tinidor', 'ehl teh-neh-DOR', 'tinidor'],
        ['el vaso', 'the glass', 'ang baso', 'ehl VAH-soh', 'baso'],
        ['el plato', 'the plate', 'ang plato', 'ehl PLAH-toh', 'plato'],
        ['los zapatos', 'the shoes', 'ang sapatos', 'lohs sah-PAH-tohs', 'sapatos'],
        ['la camisa', 'the shirt', 'ang kamiseta / polo', 'lah kah-MEE-sah', 'kamiseta']
      ],
      sentences: [
        { es: 'La mesa es grande', en: 'The table is big', fil: 'Malaki ang mesa' },
        { es: 'El vaso está en la cocina', en: 'The glass is in the kitchen', fil: 'Nasa kusina ang baso' },
        { es: 'Necesito una cuchara', en: 'I need a spoon', fil: 'Kailangan ko ng kutsara' }
      ]
    },
    {
      id: 'comida',
      title: 'La comida',
      en: 'Food & Drinks', fil: 'Pagkain at Inumin',
      icon: 'utensils',
      tip: {
        en: 'Pandesal = "pan de sal" (bread of salt). Leche flan, arroz caldo, and sopas are all from Spanish too!',
        fil: 'Pandesal = "pan de sal" (tinapay na may asin). Ang leche flan, arroz caldo, at sopas ay galing din sa Espanyol!'
      },
      words: [
        ['el agua', 'water', 'tubig', 'ehl AH-gwah', 'agua bendita'],
        ['el pan', 'bread', 'tinapay', 'ehl pahn', 'pandesal'],
        ['el arroz', 'rice', 'kanin / bigas', 'ehl ah-RROHS', 'arroz caldo'],
        ['la leche', 'milk', 'gatas', 'lah LEH-cheh', 'leche flan'],
        ['el queso', 'cheese', 'keso', 'ehl KEH-soh', 'keso'],
        ['la carne', 'meat', 'karne', 'lah KAR-neh', 'karne'],
        ['el pollo', 'chicken', 'manok', 'ehl POH-yoh'],
        ['el pescado', 'fish', 'isda', 'ehl pehs-KAH-doh'],
        ['el huevo', 'egg', 'itlog', 'ehl WEH-voh'],
        ['el café', 'coffee', 'kape', 'ehl kah-FEH', 'kape'],
        ['el azúcar', 'sugar', 'asukal', 'ehl ah-SOO-kar', 'asukal'],
        ['la sopa', 'soup', 'sabaw / sopas', 'lah SOH-pah', 'sopas']
      ],
      sentences: [
        { es: 'Quiero un café con leche', en: 'I want a coffee with milk', fil: 'Gusto ko ng kape na may gatas' },
        { es: 'Como arroz con pollo', en: 'I eat rice with chicken', fil: 'Kumakain ako ng kanin at manok' },
        { es: 'El agua está fría', en: 'The water is cold', fil: 'Malamig ang tubig' }
      ]
    },
    {
      id: 'colores',
      title: 'Los colores',
      en: 'Colors', fil: 'Mga Kulay',
      icon: 'palette',
      tip: {
        en: 'In Spanish the color comes AFTER the noun: "la casa blanca" = the white house. Colors ending in -o change to -a for feminine nouns.',
        fil: 'Sa Espanyol, nauuna ang pangngalan bago ang kulay: "la casa blanca" = ang puting bahay. Ang kulay na nagtatapos sa -o ay nagiging -a para sa pambabae.'
      },
      words: [
        ['rojo', 'red', 'pula', 'RROH-hoh'],
        ['azul', 'blue', 'asul', 'ah-SOOL', 'asul'],
        ['verde', 'green', 'berde', 'VEHR-deh', 'berde'],
        ['amarillo', 'yellow', 'dilaw', 'ah-mah-REE-yoh'],
        ['negro', 'black', 'itim', 'NEH-groh'],
        ['blanco', 'white', 'puti', 'BLAHN-koh', 'blangko'],
        ['morado', 'purple', 'lila / ube', 'moh-RAH-doh', 'morado'],
        ['rosa', 'pink', 'rosas / pink', 'RROH-sah', 'rosas'],
        ['gris', 'gray', 'abo / kulay-abo', 'grees'],
        ['naranja', 'orange', 'kahel / orange', 'nah-RAHN-hah', 'dalanghita']
      ],
      sentences: [
        { es: 'La casa es blanca', en: 'The house is white', fil: 'Puti ang bahay' },
        { es: 'Mi camisa es azul', en: 'My shirt is blue', fil: 'Asul ang kamiseta ko' },
        { es: 'El carro rojo es grande', en: 'The red car is big', fil: 'Malaki ang pulang kotse' }
      ]
    },
    {
      id: 'dias',
      title: 'Los días',
      en: 'Days & Time', fil: 'Mga Araw at Panahon',
      icon: 'calendar',
      tip: {
        en: 'Filipino days of the week are almost the same as Spanish! Even "Linggo" (Sunday) comes from "domingo". In Spanish, days are not capitalized.',
        fil: 'Halos pareho ang mga araw sa Filipino at Espanyol! Pati ang "Linggo" ay galing sa "domingo". Sa Espanyol, maliit na titik ang mga araw.'
      },
      words: [
        ['lunes', 'Monday', 'Lunes', 'LOO-nehs', 'Lunes'],
        ['martes', 'Tuesday', 'Martes', 'MAR-tehs', 'Martes'],
        ['miércoles', 'Wednesday', 'Miyerkules', 'MYEHR-koh-lehs', 'Miyerkules'],
        ['jueves', 'Thursday', 'Huwebes', 'HWEH-vehs', 'Huwebes'],
        ['viernes', 'Friday', 'Biyernes', 'VYEHR-nehs', 'Biyernes'],
        ['sábado', 'Saturday', 'Sabado', 'SAH-bah-doh', 'Sabado'],
        ['domingo', 'Sunday', 'Linggo', 'doh-MEEN-goh', 'Linggo'],
        ['hoy', 'today', 'ngayon', 'oy'],
        ['mañana', 'tomorrow', 'bukas', 'mah-NYAH-nah', 'mañana habit'],
        ['ayer', 'yesterday', 'kahapon', 'ah-YEHR'],
        ['la semana', 'the week', 'ang linggo (pitong araw)', 'lah seh-MAH-nah', 'Semana Santa']
      ],
      sentences: [
        { es: 'Hoy es lunes', en: 'Today is Monday', fil: 'Lunes ngayon' },
        { es: 'Mañana es sábado', en: 'Tomorrow is Saturday', fil: 'Sabado bukas' },
        { es: 'Trabajo de lunes a viernes', en: 'I work Monday to Friday', fil: 'Nagtatrabaho ako mula Lunes hanggang Biyernes' }
      ]
    },
    {
      id: 'pronombres',
      title: 'Yo y tú',
      en: 'People & Pronouns', fil: 'Mga Panghalip',
      icon: 'user',
      tip: {
        en: 'Use "tú" with friends and family, and "usted" to be polite - just like using "po" and "kayo" in Filipino.',
        fil: 'Gamitin ang "tú" sa kaibigan at pamilya, at "usted" para maging magalang - parang "po" at "kayo" sa Filipino.'
      },
      words: [
        ['yo', 'I', 'ako', 'yoh'],
        ['tú', 'you (casual)', 'ikaw', 'too'],
        ['usted', 'you (polite)', 'kayo / ikaw (po)', 'oos-TEHD'],
        ['él', 'he', 'siya (lalaki)', 'ehl'],
        ['ella', 'she', 'siya (babae)', 'EH-yah'],
        ['nosotros', 'we', 'tayo / kami', 'noh-SOH-trohs'],
        ['ellos', 'they', 'sila', 'EH-yohs'],
        ['el amigo', 'the friend', 'ang kaibigan', 'ehl ah-MEE-goh', 'amigo'],
        ['el hombre', 'the man', 'ang lalaki', 'ehl OHM-breh'],
        ['la mujer', 'the woman', 'ang babae', 'lah moo-HEHR']
      ],
      sentences: [
        { es: 'Yo soy filipino', en: 'I am Filipino', fil: 'Pilipino ako' },
        { es: 'Ella es mi amiga', en: 'She is my friend', fil: 'Kaibigan ko siya' },
        { es: 'Nosotros somos familia', en: 'We are family', fil: 'Pamilya tayo' }
      ]
    },
    {
      id: 'verbos',
      title: 'Verbos',
      en: 'Everyday Verbs', fil: 'Mga Pandiwa',
      icon: 'zap',
      tip: {
        en: 'For "I" (yo), most present-tense verbs end in -o: como (I eat), hablo (I speak). You can usually skip "yo" because the -o already means "I".',
        fil: 'Para sa "ako" (yo), karamihan ng pandiwa ay nagtatapos sa -o: como (kumakain ako), hablo (nagsasalita ako). Puwedeng hindi na sabihin ang "yo".'
      },
      words: [
        ['quiero', 'I want', 'gusto ko', 'KYEH-roh'],
        ['tengo', 'I have', 'mayroon ako', 'TEHN-goh'],
        ['necesito', 'I need', 'kailangan ko', 'neh-seh-SEE-toh', 'nesesidad'],
        ['como', 'I eat', 'kumakain ako', 'KOH-moh'],
        ['bebo', 'I drink', 'umiinom ako', 'BEH-boh'],
        ['hablo', 'I speak', 'nagsasalita ako', 'AH-bloh'],
        ['vivo', 'I live', 'nakatira ako', 'VEE-voh'],
        ['trabajo', 'I work', 'nagtatrabaho ako', 'trah-BAH-hoh', 'trabaho'],
        ['estudio', 'I study', 'nag-aaral ako', 'ehs-TOO-dyoh', 'estudyante'],
        ['voy', 'I go', 'pupunta ako', 'voy']
      ],
      sentences: [
        { es: 'Hablo un poco de español', en: 'I speak a little Spanish', fil: 'Marunong ako ng kaunting Espanyol' },
        { es: 'Vivo en Manila', en: 'I live in Manila', fil: 'Nakatira ako sa Maynila' },
        { es: 'Quiero agua, por favor', en: 'I want water, please', fil: 'Gusto ko ng tubig, pakiusap' }
      ]
    },
    {
      id: 'preguntas',
      title: 'Preguntas',
      en: 'Questions', fil: 'Mga Tanong',
      icon: 'help',
      tip: {
        en: 'Question words always have an accent mark: qué, quién, dónde. "¿Cuánto?" is how you ask the price - very useful at the market!',
        fil: 'Laging may tuldik ang mga salitang patanong: qué, quién, dónde. Ang "¿Cuánto?" ay para itanong ang presyo - magagamit sa palengke!'
      },
      words: [
        ['¿qué?', 'what?', 'ano?', 'keh'],
        ['¿quién?', 'who?', 'sino?', 'kyehn'],
        ['¿dónde?', 'where?', 'saan?', 'DOHN-deh'],
        ['¿cuándo?', 'when?', 'kailan?', 'KWAHN-doh'],
        ['¿por qué?', 'why?', 'bakit?', 'por KEH'],
        ['¿cómo?', 'how?', 'paano?', 'KOH-moh'],
        ['¿cuánto?', 'how much?', 'magkano? / ilan?', 'KWAHN-toh'],
        ['¿cuál?', 'which?', 'alin?', 'kwahl']
      ],
      sentences: [
        { es: '¿Dónde está el baño?', en: 'Where is the bathroom?', fil: 'Nasaan ang banyo?' },
        { es: '¿Cuánto cuesta esto?', en: 'How much does this cost?', fil: 'Magkano ito?' },
        { es: '¿Quién es ella?', en: 'Who is she?', fil: 'Sino siya?' }
      ]
    },
    {
      id: 'lugares',
      title: 'Lugares',
      en: 'Places & Travel', fil: 'Mga Lugar at Paglalakbay',
      icon: 'map',
      tip: {
        en: 'Directions you already know: "diretso" comes from "derecho" (straight). Use "a la izquierda" (to the left) and "a la derecha" (to the right).',
        fil: 'Alam mo na ang "diretso" - galing sa "derecho". Gamitin ang "a la izquierda" (sa kaliwa) at "a la derecha" (sa kanan).'
      },
      words: [
        ['la calle', 'the street', 'ang kalye', 'lah KAH-yeh', 'kalye'],
        ['la escuela', 'the school', 'ang paaralan', 'lah ehs-KWEH-lah', 'eskuwela'],
        ['el hospital', 'the hospital', 'ang ospital', 'ehl ohs-pee-TAHL', 'ospital'],
        ['el mercado', 'the market', 'ang palengke', 'ehl mehr-KAH-doh', 'merkado'],
        ['la iglesia', 'the church', 'ang simbahan', 'lah ee-GLEH-syah', 'iglesia'],
        ['el baño', 'the bathroom', 'ang banyo / CR', 'ehl BAH-nyoh', 'banyo'],
        ['la playa', 'the beach', 'ang dalampasigan / beach', 'lah PLAH-yah'],
        ['el aeropuerto', 'the airport', 'ang paliparan', 'ehl ah-eh-roh-PWEHR-toh'],
        ['derecho', 'straight ahead', 'diretso', 'deh-REH-choh', 'diretso'],
        ['a la izquierda', 'to the left', 'sa kaliwa', 'ah lah ees-KYEHR-dah'],
        ['a la derecha', 'to the right', 'sa kanan', 'ah lah deh-REH-chah']
      ],
      sentences: [
        { es: 'El mercado está a la derecha', en: 'The market is to the right', fil: 'Nasa kanan ang palengke' },
        { es: 'Voy a la playa', en: 'I am going to the beach', fil: 'Pupunta ako sa beach' },
        { es: 'Siga derecho, por favor', en: 'Go straight ahead, please', fil: 'Diretso lang po' }
      ]
    },
    {
      id: 'frases',
      title: 'Frases útiles',
      en: 'Useful Phrases', fil: 'Mga Kapaki-pakinabang na Parirala',
      icon: 'chat',
      tip: {
        en: 'You can now introduce yourself! Practice saying "Me llamo..." and "Soy de Filipinas" out loud. Speaking practice builds confidence fast.',
        fil: 'Kaya mo nang magpakilala! Sanayin ang "Me llamo..." at "Soy de Filipinas" nang malakas. Mabilis tumaas ang kumpiyansa kapag nagsasalita.'
      },
      words: [
        ['me llamo...', 'my name is...', 'ang pangalan ko ay...', 'meh YAH-moh'],
        ['¿cómo te llamas?', "what's your name?", 'ano ang pangalan mo?', 'KOH-moh teh YAH-mahs'],
        ['soy de Filipinas', 'I am from the Philippines', 'taga-Pilipinas ako', 'soy deh fee-lee-PEE-nahs', 'Filipinas'],
        ['no entiendo', "I don't understand", 'hindi ko maintindihan', 'noh ehn-TYEHN-doh', 'intindi'],
        ['¿hablas inglés?', 'do you speak English?', 'marunong ka bang mag-Ingles?', 'AH-blahs een-GLEHS', 'Ingles'],
        ['más despacio', 'more slowly', 'mas dahan-dahan', 'mahs dehs-PAH-syoh', 'despasyo'],
        ['tengo hambre', "I'm hungry", 'gutom na ako', 'TEHN-goh AHM-breh'],
        ['¿cuánto cuesta?', 'how much does it cost?', 'magkano ito?', 'KWAHN-toh KWEHS-tah'],
        ['te quiero', 'I love you', 'mahal kita', 'teh KYEH-roh'],
        ['¡salud!', 'cheers! / bless you!', 'tagay! / kalusugan!', 'sah-LOOD', 'salud']
      ],
      sentences: [
        { es: 'Me llamo Juan y soy de Filipinas', en: 'My name is Juan and I am from the Philippines', fil: 'Ako si Juan at taga-Pilipinas ako' },
        { es: 'No entiendo, más despacio por favor', en: 'I don\'t understand, more slowly please', fil: 'Hindi ko maintindihan, pakibagalan po' },
        { es: '¿Cómo te llamas?', en: 'What is your name?', fil: 'Ano ang pangalan mo?' }
      ]
    }
  ]
};

/* Languages shown in the picker. Only Spanish has content today. */
window.LANGUAGES = [
  { id: 'es', name: 'Español', en: 'Spanish', flag: ['#AA151B', '#F1BF00', '#AA151B'], ready: true },
  { id: 'fr', name: 'Français', en: 'French', flag: ['#0055A4', '#FFFFFF', '#EF4135'], vertical: true, ready: false },
  { id: 'it', name: 'Italiano', en: 'Italian', flag: ['#009246', '#FFFFFF', '#CE2B37'], vertical: true, ready: false },
  { id: 'ja', name: '日本語', en: 'Japanese', flag: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], dot: '#BC002D', ready: false },
  { id: 'ko', name: '한국어', en: 'Korean', flag: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], dot: '#CD2E3A', ready: false }
];

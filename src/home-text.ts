/**
 * The text of the home page in both languages.
 * When you change one language, change the other one too.
 */
export type Lang = 'en' | 'de';

const en = {
  url: '/',
  metaDescription:
    "Simon Hirschler, Master's student in automation and control engineering and research assistant at Fraunhofer ITWM.",
  menu: { label: 'Sections', skip: 'Skip to content', projects: 'Projects', about: 'About', tech: 'Skills', contact: 'Contact' },
  plot: 'Step response of a second-order control loop: the output overshoots once and settles on the setpoint.',
  lead: "I'm a Master's student in Automation and Control Engineering with a strong interest in industrial software engineering, real-time data acquisition, control systems and scientific computing.",
  work: 'I work as a research assistant (HiWi) at the Fraunhofer Institute for Industrial Mathematics (ITWM), where I develop software for industrial measurement systems and high-throughput data acquisition pipelines.',
  email: 'Email',
  cv: 'CV',
  projects: 'Closing the Loop',
  projectsIntro: "Projects from idea to working system, including what didn't work.",
  projectsNote: '', // only needed in German
  about: 'About me',
  interestsIntro: 'My interests lie at the intersection of:',
  interests: [
    'Control engineering',
    'Robotics',
    'Distributed measurement systems',
    'Scientific and industrial software development',
    'Signal processing',
    'Embedded and hardware-oriented software',
    'Real-time visualization',
    'Modern C++ and Python',
  ],
  statement:
    'I enjoy designing complete software systems, from communicating with hardware and acquiring measurement data to processing signals and developing intuitive desktop applications for visualization and analysis.',
  learning: 'Current learning goals',
  goals: ['Modern C++ (C++20/23 patterns)', 'ROS 2', 'Distributed systems', 'High-performance computing'],
  tech: 'Technologies',
  languages: 'Programming languages',
  hardware: 'Industrial hardware',
  contact: 'Contact',
};

const de: typeof en = {
  url: '/de/',
  metaDescription:
    'Simon Hirschler, Masterstudium der Automatisierungs- und Regelungstechnik und wissenschaftliche Hilfskraft am Fraunhofer ITWM.',
  menu: { label: 'Abschnitte', skip: 'Zum Inhalt springen', projects: 'Projekte', about: 'Über mich', tech: 'Skills', contact: 'Kontakt' },
  plot: 'Sprungantwort eines Regelkreises zweiter Ordnung: Der Ausgang schwingt einmal über und pendelt sich auf den Sollwert ein.',
  lead: 'Ich studiere Automatisierungs- und Regelungstechnik im Master und interessiere mich besonders für industrielle Softwareentwicklung, Echtzeit-Datenerfassung, Regelungssysteme und wissenschaftliches Rechnen.',
  work: 'Ich arbeite als wissenschaftliche Hilfskraft (HiWi) am Fraunhofer-Institut für Techno- und Wirtschaftsmathematik (ITWM). Dort entwickle ich Software für industrielle Messsysteme und für die Datenerfassung mit hohem Durchsatz.',
  email: 'E-Mail',
  cv: 'Lebenslauf',
  projects: 'Closing the Loop',
  projectsIntro: 'Projekte von der Idee bis zum funktionierenden System, auch mit dem, was nicht geklappt hat.',
  projectsNote: 'Die Projektseiten sind auf Englisch.',
  about: 'Über mich',
  interestsIntro: 'Meine Interessen liegen an der Schnittstelle von:',
  interests: [
    'Regelungstechnik',
    'Robotik',
    'Verteilte Messsysteme',
    'Wissenschaftliche und industrielle Softwareentwicklung',
    'Signalverarbeitung',
    'Eingebettete und hardwarenahe Software',
    'Echtzeit-Visualisierung',
    'Modernes C++ und Python',
  ],
  statement:
    'Ich entwerfe gerne vollständige Softwaresysteme: von der Kommunikation mit der Hardware und der Messdatenerfassung über die Signalverarbeitung bis zu intuitiven Desktop-Anwendungen für Visualisierung und Analyse.',
  learning: 'Aktuelle Lernziele',
  goals: ['Modernes C++ (C++20/23-Patterns)', 'ROS 2', 'Verteilte Systeme', 'Hochleistungsrechnen (HPC)'],
  tech: 'Technologien',
  languages: 'Programmiersprachen',
  hardware: 'Industrielle Hardware',
  contact: 'Kontakt',
};

export const homeText = { en, de };

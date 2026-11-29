export type Project = { name: string; problem: string; role?: string; stack?: string; link?: string }

export const content = {
  headline: 'Python Developer & Automation Engineer | Wireless, Networking & Backend Systems',
  summary: [
    'I’m a Python Software Engineer who builds backend and wireless applications, stress-tests them to uncover edge cases and ensures bugs never reach production.',
    'Currently, I work at Volvo as an ESW Application Engineer, wearing a dual hat as both a Software Developer and Functional Tester, alongside serving as the team’s Scrum Master. My day-to-day sits primarily in the application layer and wireless domain: architecting scalable pytest automation frameworks, validating regression suites, and diving deep across all system layers for rapid root-cause debugging.',
    'Outside of work, I’m a curious builder who enjoys exploring new domains through side projects, from full-stack web apps to security and networking tools. To keep my problem-solving sharp, I regularly grind LeetCode and Codeforces completely without AI, taking the slower, fundamentals-first route to build real algorithmic intuition.',
    'When I step away from the terminal, you’ll find me watching anime, catching up on movies and series, reading, or talking sports, especially if it’s about Tottenham Hotspur or Royal Challengers Bengaluru (RCB). Yes, I know a thing or two about loyalty and high-stakes drama.',
  ],
  roles: [
    {
      company: 'Volvo',
      role: 'ESW Application Engineer',
      dates: '2021 – Present',
      outcomes: [
        'Owned end-to-end reliability and performance of 22 production telematics microservices handling real-time vehicle data at scale, ensuring near-zero failure rate through monitoring, tuning, and architectural improvements.',
        'Led production incident response and root cause analysis across distributed backend systems, drove regression prevention strategy and reduced production incidents by 40%.',
        'Acted as release reliability owner for CI/CD pipelines, triaging nightly and release failures and ensuring production-grade deployment stability across environments.',
        'Designed and owned event-driven telemetry pipeline for real-time vehicle data ingestion, ensuring structured, reliable delivery from ECU → cloud backend → analytics systems.',
        'Built secure CoAP-over-BLE communication stack using mTLS and DTLS, enabling authenticated and encrypted mobile-to-vehicle interactions under constrained embedded environments.',
        'Developed backend systems for EV features including charging workflows, OTA updates, driver authentication, and regulatory HOS compliance systems.',
        'Designed pytest-based test automation framework covering 2,000/3,500 test cases, improving regression coverage and CI reliability across distributed services.',
        'Reduced test execution time by 40–50% through test architecture optimization while increasing coverage and failure detectability.',
        'Improved Wi-Fi/BLE subsystem performance through system-level profiling and optimization, reducing CPU overhead and improving boot-time behavior.',
        'Leading LLM-based test generation initiative using agent-based workflows to automate structured test creation from requirements and CAN data.',
        'Served as Scrum Master, driving cross-team execution across backend, embedded, QA, and mobile teams.',
      ],
    },
    {
      company: 'Volvo',
      role: 'Software Engineering Intern',
      dates: 'Nov 2020 – Dec 2021',
      outcomes: [
        'Improved backend API latency by 60% (1.0s → 0.4s) by optimizing asynchronous processing and removing pipeline bottlenecks.',
        'Built production features and owned end-to-end validation across functional, performance, and regression testing.',
        'Developed a Pytest-based automation framework for distributed services, improving test coverage and release reliability.',
        'Worked with backend engineers to debug distributed system issues and identify performance bottlenecks.',
        'Debugged ECU builds and analyzed runtime behavior to identify inefficiencies and propose optimizations.',
        'Supported release cycles by quickly identifying and resolving nightly and pre-production regression failures.',
      ],
    },
  ],
  skills: [
    {
      category: 'Languages & Core Programming',
      items: [
        { name: 'Python', icon: '/skills/python.svg' },
        { name: 'C++', icon: '/skills/cplusplus.svg' },
        { name: 'Bash' },
        { name: 'Object-Oriented Programming (OOP)' },
      ],
    },
    {
      category: 'Test Automation, QA & Validation',
      items: [
        { name: 'pytest', icon: '/skills/pytest.svg' },
        { name: 'GoogleTest (gtest)' },
        { name: 'Playwright', icon: '/skills/playwright.svg' },
        { name: 'API Testing', icon: '/skills/postman.svg' },
        { name: 'REST API Testing' },
        { name: 'Test Automation', icon: '/skills/selenium.svg' },
        { name: 'Quality Assurance (QA)' },
        { name: 'Software Validation' },
        { name: 'Hardware-in-the-Loop (HIL) & Embedded Software Testing' },
      ],
    },
    {
      category: 'Backend & Systems Infrastructure',
      items: [
        { name: 'FastAPI', icon: '/skills/fastapi.svg' },
        { name: 'Flask', icon: '/skills/flask.svg' },
        { name: 'Pydantic', icon: '/skills/pydantic.svg' },
        { name: 'REST APIs' },
        { name: 'Linux', icon: '/skills/linux.svg' },
        { name: 'Docker', icon: '/skills/docker.svg' },
        { name: 'PostgreSQL', icon: '/skills/postgresql.svg' },
        { name: 'MongoDB', icon: '/skills/mongodb.svg' },
        { name: 'CI/CD' },
        { name: 'DevOps' },
      ],
    },
    {
      category: 'Networking & Wireless Protocols',
      items: [
        { name: 'Computer Networking', icon: '/skills/wireshark.svg' },
        { name: 'Wi-Fi (wpa_supplicant / D-Bus)', icon: '/skills/wifi.svg' },
        { name: 'Bluetooth Low Energy (BLE)', icon: '/skills/bluetooth.svg' },
        { name: 'CoAP' },
        { name: 'CAN' },
        { name: 'UDS' },
      ],
    },
    {
      category: 'Agile & Delivery',
      items: [
        { name: 'Agile Methodology' },
        { name: 'Scrum' },
        { name: 'Scrum Master' },
        { name: 'SDLC' },
      ],
    },
    {
      category: 'Web & Automation Scripting',
      items: [
        { name: 'JavaScript', icon: '/skills/javascript.svg' },
        { name: 'TypeScript', icon: '/skills/typescript.svg' },
      ],
    },
    {
      category: 'AI & Applied Automation',
      items: [
        { name: 'Generative AI / LLM-Assisted Automation' },
        { name: 'Machine Learning (ML)', icon: '/skills/scikitlearn.svg' },
      ],
    },
    {
      category: 'Security',
      items: [
        { name: 'Network Security' },
        { name: 'Software Security Testing', icon: '/skills/owasp.svg' },
      ],
    },
  ],
  projects: [
    {
      name: 'AegisAuth (Zero-Trust API Gateway)',
      problem: 'Security-focused FastAPI gateway implementing OIDC/Keycloak integration, JWKS JWT validation, Redis-backed sliding-window rate limiting, and active defense mechanisms including browser-risk scoring and honeypot endpoints.',
      stack: 'FastAPI, Keycloak, Redis',
    },
    {
      name: 'Distributed Multi-Agent Orchestration Engine (2026)',
      problem: 'AsyncIO-based multi-agent system using the Gemini API, with planner, researcher, analyst, and critic agents running parallel tasks and structured reasoning workflows. Includes an agent communication protocol, state management, dynamic task routing, and fault tolerance with graceful degradation.',
      stack: 'Python, AsyncIO, Gemini API',
    },
  ] as Project[],
  email: 'bharathpraj06@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bharath-p-470514100/',
  github: 'https://github.com/BHARATHPRAJ',
}

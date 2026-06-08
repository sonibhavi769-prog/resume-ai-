/**
 * Centralized Skill and Keyword Database by Target Role
 * Supports 10 core job tracks, alias parsing, and importance weights.
 */

const ROLE_SKILLS_MAP = {
  'Frontend Developer': [
    { name: 'React', aliases: ['react', 'reactjs', 'react.js', 'react js'] },
    { name: 'TypeScript', aliases: ['typescript', 'ts'] },
    { name: 'JavaScript', aliases: ['javascript', 'js', 'es6', 'ecmascript'] },
    { name: 'REST API', aliases: ['rest api', 'restful api'] },
    { name: 'Redux', aliases: ['redux', 'redux-toolkit', 'redux-saga'] },
    { name: 'Git', aliases: ['git', 'github', 'gitlab', 'version control'] },
    { name: 'Testing', aliases: ['testing', 'jest', 'cypress', 'unit testing', 'unit test', 'rtl', 'react testing library'] },
    { name: 'HTML & CSS', aliases: ['html', 'css', 'html5', 'css3', 'sass', 'scss'] },
    { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'] },
    { name: 'Webpack / Vite', aliases: ['webpack', 'vite', 'bundlers', 'babel'] }
  ],
  'Backend Developer': [
    { name: 'Node.js', aliases: ['node', 'nodejs', 'node.js'] },
    { name: 'Express.js', aliases: ['express', 'expressjs', 'express.js'] },
    { name: 'JavaScript', aliases: ['javascript', 'js', 'es6'] },
    { name: 'Databases', aliases: ['database', 'databases', 'sql', 'nosql', 'mongodb', 'mongo', 'postgresql', 'postgres', 'mysql', 'redis'] },
    { name: 'REST API', aliases: ['rest api', 'restful api', 'graphql'] },
    { name: 'Docker', aliases: ['docker', 'containers', 'containerization'] },
    { name: 'Git', aliases: ['git', 'github', 'gitlab'] },
    { name: 'Python', aliases: ['python', 'django', 'flask'] },
    { name: 'Cloud Services', aliases: ['aws', 'amazon web services', 'gcp', 'azure', 'cloud'] },
    { name: 'Testing', aliases: ['testing', 'jest', 'mocha', 'chai', 'unit testing'] }
  ],
  'Full Stack Developer': [
    { name: 'React', aliases: ['react', 'reactjs', 'react.js'] },
    { name: 'Node.js', aliases: ['node', 'nodejs', 'node.js'] },
    { name: 'Express.js', aliases: ['express', 'expressjs', 'express.js'] },
    { name: 'JavaScript', aliases: ['javascript', 'js', 'es6'] },
    { name: 'TypeScript', aliases: ['typescript', 'ts'] },
    { name: 'Databases', aliases: ['database', 'databases', 'sql', 'nosql', 'mongodb', 'mongo', 'postgresql', 'mysql'] },
    { name: 'REST API', aliases: ['rest api', 'restful api', 'graphql'] },
    { name: 'Docker', aliases: ['docker', 'containers'] },
    { name: 'Git', aliases: ['git', 'github'] },
    { name: 'HTML & CSS', aliases: ['html', 'css', 'tailwind'] }
  ],
  'Data Analyst': [
    { name: 'Python', aliases: ['python', 'py'] },
    { name: 'SQL', aliases: ['sql', 'mysql', 'postgresql', 'sqlite', 'queries'] },
    { name: 'Excel', aliases: ['excel', 'spreadsheet', 'spreadsheets', 'vlookup'] },
    { name: 'Tableau / Power BI', aliases: ['tableau', 'power bi', 'powerbi', 'bi tools', 'dashboards'] },
    { name: 'Data Visualization', aliases: ['visualization', 'matplotlib', 'seaborn', 'ggplot'] },
    { name: 'Statistics', aliases: ['statistics', 'stats', 'probability', 'hypothesis testing'] },
    { name: 'Pandas & NumPy', aliases: ['pandas', 'numpy', 'dataframes'] },
    { name: 'Data Cleaning', aliases: ['cleaning', 'wrangling', 'preprocessing'] },
    { name: 'R', aliases: ['r', 'r-programming', 'rstudio'] },
    { name: 'Git', aliases: ['git', 'github'] }
  ],
  'Software Engineer': [
    { name: 'Data Structures', aliases: ['data structures', 'dsa', 'arrays', 'trees', 'graphs'] },
    { name: 'Algorithms', aliases: ['algorithms', 'sorting', 'search', 'complexity'] },
    { name: 'Git', aliases: ['git', 'github', 'version control'] },
    { name: 'Testing', aliases: ['testing', 'unit test', 'integration test', 'jest', 'junit', 'pytest'] },
    { name: 'Object-Oriented Programming', aliases: ['oop', 'object-oriented', 'classes', 'interfaces'] },
    { name: 'System Design', aliases: ['system design', 'architecture', 'scalability', 'microservices'] },
    { name: 'Java', aliases: ['java', 'spring', 'spring boot'] },
    { name: 'Python', aliases: ['python', 'py'] },
    { name: 'C++', aliases: ['c++', 'cpp'] },
    { name: 'Databases', aliases: ['sql', 'database', 'databases', 'postgresql', 'mongodb'] }
  ],
  'DevOps Engineer': [
    { name: 'Linux', aliases: ['linux', 'unix', 'ubuntu', 'centos', 'bash', 'shell'] },
    { name: 'Docker', aliases: ['docker', 'containers', 'containerization'] },
    { name: 'Kubernetes', aliases: ['kubernetes', 'k8s', 'helm'] },
    { name: 'CI/CD Pipelines', aliases: ['ci/cd', 'ci / cd', 'jenkins', 'github actions', 'gitlab ci', 'bitbucket pipelines'] },
    { name: 'Terraform', aliases: ['terraform', 'iac', 'infrastructure as code'] },
    { name: 'AWS', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'iam'] },
    { name: 'Git', aliases: ['git', 'github', 'gitlab'] },
    { name: 'Ansible', aliases: ['ansible', 'chef', 'puppet'] },
    { name: 'Monitoring', aliases: ['monitoring', 'prometheus', 'grafana', 'datadog', 'elk'] },
    { name: 'Python / Bash Scripting', aliases: ['python', 'bash', 'scripting', 'shell script'] }
  ],
  'Mobile Developer': [
    { name: 'React Native', aliases: ['react native', 'react-native'] },
    { name: 'Flutter', aliases: ['flutter', 'dart'] },
    { name: 'Swift', aliases: ['swift', 'ios', 'xcode'] },
    { name: 'Kotlin', aliases: ['kotlin', 'android', 'android studio'] },
    { name: 'REST API', aliases: ['rest api', 'restful api'] },
    { name: 'Git', aliases: ['git', 'github'] },
    { name: 'App Deployment', aliases: ['app store', 'play store', 'deployment', 'testflight'] },
    { name: 'JavaScript / TypeScript', aliases: ['javascript', 'js', 'typescript', 'ts'] },
    { name: 'Mobile Architecture', aliases: ['mvc', 'mvvm', 'clean architecture', 'state management'] },
    { name: 'Java', aliases: ['java', 'android sdk'] }
  ],
  'Cloud Engineer': [
    { name: 'AWS', aliases: ['aws', 'amazon web services', 'cloud'] },
    { name: 'Docker', aliases: ['docker', 'containers'] },
    { name: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
    { name: 'Terraform', aliases: ['terraform', 'iac', 'infrastructure as code'] },
    { name: 'Linux', aliases: ['linux', 'bash', 'shell'] },
    { name: 'Cloud Security', aliases: ['security', 'iam', 'vpc', 'firewalls'] },
    { name: 'Git', aliases: ['git', 'github'] },
    { name: 'CI/CD', aliases: ['ci/cd', 'jenkins', 'github actions'] },
    { name: 'Serverless', aliases: ['serverless', 'lambda', 'cloud functions'] },
    { name: 'Azure / GCP', aliases: ['azure', 'gcp', 'google cloud'] }
  ],
  'Cybersecurity Analyst': [
    { name: 'Network Security', aliases: ['network security', 'tcp/ip', 'dns', 'routing', 'protocols'] },
    { name: 'Cryptography', aliases: ['cryptography', 'encryption', 'ssl', 'tls', 'certificates'] },
    { name: 'Firewalls / VPNs', aliases: ['firewall', 'firewalls', 'vpn', 'vpns', 'ids', 'ips'] },
    { name: 'Threat Analysis', aliases: ['threat', 'vulnerability', 'penetration testing', 'pentesting', 'owasp'] },
    { name: 'Linux', aliases: ['linux', 'kali', 'command line'] },
    { name: 'Python', aliases: ['python', 'scripting'] },
    { name: 'Identity & Access Management', aliases: ['iam', 'oauth', 'saml', 'active directory'] },
    { name: 'SIEM Tools', aliases: ['siem', 'splunk', 'wireshark', 'soc', 'log analysis'] },
    { name: 'Incident Response', aliases: ['incident response', 'forensics', 'disaster recovery'] },
    { name: 'Compliance Standards', aliases: ['compliance', 'gdpr', 'hipaa', 'iso 27001', 'soc2'] }
  ],
  'UI/UX Designer': [
    { name: 'Figma', aliases: ['figma'] },
    { name: 'Adobe XD', aliases: ['adobe xd', 'xd', 'photoshop', 'illustrator'] },
    { name: 'Sketch', aliases: ['sketch'] },
    { name: 'Wireframing', aliases: ['wireframe', 'wireframing', 'wireframes', 'mockups'] },
    { name: 'Prototyping', aliases: ['prototype', 'prototyping', 'interactive prototypes'] },
    { name: 'User Research', aliases: ['user research', 'interviews', 'surveys', 'personas'] },
    { name: 'Usability Testing', aliases: ['usability testing', 'user testing', 'heuristics'] },
    { name: 'User Flows', aliases: ['user flow', 'user flows', 'sitemaps', 'information architecture'] },
    { name: 'Visual Design', aliases: ['visual design', 'ui design', 'branding', 'typography', 'color theory'] },
    { name: 'Interaction Design', aliases: ['interaction design', 'ixd', 'micro-interactions', 'animations'] }
  ]
};

// Keyword suggestions mapped by role with their relative importance weight (1 to 5, where 5 is critical)
const ROLE_KEYWORDS_MAP = {
  'Frontend Developer': [
    { keyword: 'React', weight: 5 },
    { keyword: 'TypeScript', weight: 5 },
    { keyword: 'REST APIs', weight: 4 },
    { keyword: 'Redux / State Management', weight: 4 },
    { keyword: 'Responsive Design', weight: 4 },
    { keyword: 'Vite / Webpack', weight: 3 },
    { keyword: 'Jest / Cypress', weight: 3 },
    { keyword: 'Git Version Control', weight: 4 },
    { keyword: 'Next.js', weight: 4 },
    { keyword: 'Tailwind CSS', weight: 3 },
    { keyword: 'Web Performance Optimization', weight: 4 },
    { keyword: 'Agile / Scrum', weight: 3 },
    { keyword: 'Semantic HTML', weight: 3 },
    { keyword: 'Accessibility (a11y)', weight: 3 },
    { keyword: 'CSS Grid / Flexbox', weight: 2 }
  ],
  'Backend Developer': [
    { keyword: 'Node.js', weight: 5 },
    { keyword: 'Express.js', weight: 5 },
    { keyword: 'RESTful APIs', weight: 5 },
    { keyword: 'MongoDB / SQL', weight: 5 },
    { keyword: 'Microservices', weight: 4 },
    { keyword: 'Docker Containers', weight: 4 },
    { keyword: 'GraphQL', weight: 3 },
    { keyword: 'Redis Caching', weight: 3 },
    { keyword: 'CI/CD Pipelines', weight: 4 },
    { keyword: 'AWS Services', weight: 4 },
    { keyword: 'System Scalability', weight: 5 },
    { keyword: 'Unit Testing', weight: 3 },
    { keyword: 'JWT Authentication', weight: 4 },
    { keyword: 'Server Security', weight: 4 },
    { keyword: 'Database Indexing', weight: 3 }
  ],
  'Full Stack Developer': [
    { keyword: 'React', weight: 5 },
    { keyword: 'Node.js', weight: 5 },
    { keyword: 'Express.js', weight: 4 },
    { keyword: 'TypeScript', weight: 4 },
    { keyword: 'Databases (SQL/NoSQL)', weight: 5 },
    { keyword: 'RESTful APIs', weight: 5 },
    { keyword: 'Docker', weight: 3 },
    { keyword: 'Git Version Control', weight: 4 },
    { keyword: 'CI/CD Integration', weight: 3 },
    { keyword: 'AWS Cloud Services', weight: 4 },
    { keyword: 'System Architecture', weight: 4 },
    { keyword: 'Responsive Web Design', weight: 3 },
    { keyword: 'JWT Session Auth', weight: 4 },
    { keyword: 'Microservices', weight: 3 },
    { keyword: 'Agile Development', weight: 3 }
  ],
  'Data Analyst': [
    { keyword: 'SQL Querying', weight: 5 },
    { keyword: 'Python Data Analysis', weight: 5 },
    { keyword: 'Tableau Dashboards', weight: 5 },
    { keyword: 'Power BI', weight: 4 },
    { keyword: 'Data Cleansing', weight: 4 },
    { keyword: 'Statistical Modeling', weight: 4 },
    { keyword: 'Pandas & NumPy', weight: 4 },
    { keyword: 'Microsoft Excel VBA', weight: 3 },
    { keyword: 'Data Visualization', weight: 4 },
    { keyword: 'Hypothesis Testing', weight: 3 },
    { keyword: 'Data Warehousing', weight: 3 },
    { keyword: 'A/B Testing Metrics', weight: 4 },
    { keyword: 'Predictive Analytics', weight: 3 },
    { keyword: 'ETL Pipelines', weight: 3 },
    { keyword: 'Google Analytics', weight: 2 }
  ],
  'Software Engineer': [
    { keyword: 'Algorithms & Complexity', weight: 5 },
    { keyword: 'Data Structures (DSA)', weight: 5 },
    { keyword: 'System Design & Scalability', weight: 5 },
    { keyword: 'Object-Oriented Programming (OOP)', weight: 5 },
    { keyword: 'Java / Spring Boot', weight: 4 },
    { keyword: 'Python Programming', weight: 4 },
    { keyword: 'Git Workflow', weight: 4 },
    { keyword: 'Microservices Architecture', weight: 4 },
    { keyword: 'Design Patterns', weight: 4 },
    { keyword: 'SQL & NoSQL Databases', weight: 4 },
    { keyword: 'Unit & Integration Testing', weight: 3 },
    { keyword: 'Cloud Deployment', weight: 3 },
    { keyword: 'Agile Methodologies', weight: 3 },
    { keyword: 'Docker Containers', weight: 3 },
    { keyword: 'Linux Systems', weight: 3 }
  ],
  'DevOps Engineer': [
    { keyword: 'CI/CD Pipelines', weight: 5 },
    { keyword: 'Docker Containerization', weight: 5 },
    { keyword: 'Kubernetes Orchestration', weight: 5 },
    { keyword: 'Terraform IaC', weight: 5 },
    { keyword: 'AWS / GCP Cloud', weight: 4 },
    { keyword: 'Linux System Administration', weight: 4 },
    { keyword: 'Bash / Python Scripting', weight: 4 },
    { keyword: 'Prometheus & Grafana Monitoring', weight: 4 },
    { keyword: 'Git Gitflow', weight: 4 },
    { keyword: 'Ansible Configuration', weight: 3 },
    { keyword: 'Jenkins Automation', weight: 4 },
    { keyword: 'Site Reliability Engineering (SRE)', weight: 4 },
    { keyword: 'Cloud Networking & VPC', weight: 3 },
    { keyword: 'ELK Logging Stack', weight: 3 },
    { keyword: 'Cybersecurity Policies', weight: 3 }
  ],
  'Mobile Developer': [
    { keyword: 'React Native', weight: 5 },
    { keyword: 'Flutter & Dart', weight: 4 },
    { keyword: 'Swift (iOS)', weight: 5 },
    { keyword: 'Kotlin (Android)', weight: 5 },
    { keyword: 'Mobile App Store Guidelines', weight: 4 },
    { keyword: 'State Management (Redux/Provider)', weight: 4 },
    { keyword: 'RESTful API Integration', weight: 4 },
    { keyword: 'MVVM Architecture', weight: 4 },
    { keyword: 'Git Versioning', weight: 4 },
    { keyword: 'Push Notifications', weight: 3 },
    { keyword: 'Mobile UI/UX Guidelines', weight: 3 },
    { keyword: 'SQLite / CoreData', weight: 3 },
    { keyword: 'Unit & UI Testing', weight: 3 },
    { keyword: 'Offline Syncing', weight: 3 },
    { keyword: 'Xcode / Android Studio tools', weight: 3 }
  ],
  'Cloud Engineer': [
    { keyword: 'AWS Services', weight: 5 },
    { keyword: 'Cloud Architecture Design', weight: 5 },
    { keyword: 'Terraform IaC', weight: 5 },
    { keyword: 'Docker & Kubernetes', weight: 4 },
    { keyword: 'Cloud Security & IAM', weight: 5 },
    { keyword: 'Azure / GCP Services', weight: 4 },
    { keyword: 'CI/CD Deployments', weight: 4 },
    { keyword: 'Linux Administration', weight: 3 },
    { keyword: 'Serverless Architectures', weight: 4 },
    { keyword: 'Load Balancers & Autoscaling', weight: 4 },
    { keyword: 'VPC & Cloud Networking', weight: 4 },
    { keyword: 'Disaster Recovery Systems', weight: 3 },
    { keyword: 'Cost Optimization', weight: 3 },
    { keyword: 'CloudWatch / Stackdriver Monitoring', weight: 3 },
    { keyword: 'Git Automation', weight: 3 }
  ],
  'Cybersecurity Analyst': [
    { keyword: 'Network Security Protocols', weight: 5 },
    { keyword: 'Vulnerability Assessments', weight: 5 },
    { keyword: 'Penetration Testing (Pentesting)', weight: 4 },
    { keyword: 'Incident Response & Handling', weight: 5 },
    { keyword: 'Firewalls & VPNs configuration', weight: 4 },
    { keyword: 'SIEM Tools (Splunk)', weight: 4 },
    { keyword: 'Identity & Access Management (IAM)', weight: 4 },
    { keyword: 'OWASP Top 10 vulnerabilities', weight: 4 },
    { keyword: 'ISO 27001 / SOC2 Compliance', weight: 3 },
    { keyword: 'Cryptography & Encryption', weight: 4 },
    { keyword: 'Linux / Command Line Tools', weight: 3 },
    { keyword: 'Threat Intelligence Analysis', weight: 4 },
    { keyword: 'Wireshark Packet Analysis', weight: 3 },
    { keyword: 'Intrusion Detection Systems (IDS/IPS)', weight: 4 },
    { keyword: 'Security Auditing', weight: 3 }
  ],
  'UI/UX Designer': [
    { keyword: 'Figma Prototyping', weight: 5 },
    { keyword: 'Wireframing & Mockups', weight: 5 },
    { keyword: 'User Research Methods', weight: 5 },
    { keyword: 'Usability Testing', weight: 4 },
    { keyword: 'Information Architecture (IA)', weight: 4 },
    { keyword: 'User Journey Mapping', weight: 4 },
    { keyword: 'Interaction Design (IxD)', weight: 4 },
    { keyword: 'Visual UI Design', weight: 5 },
    { keyword: 'Typography & Layout Rules', weight: 3 },
    { keyword: 'Design System creation', weight: 4 },
    { keyword: 'Adobe Creative Suite', weight: 3 },
    { keyword: 'Mobile App Design guidelines', weight: 4 },
    { keyword: 'User Personas', weight: 3 },
    { keyword: 'Heuristic Evaluations', weight: 3 },
    { keyword: 'A/B Testing Support', weight: 2 }
  ]
};

// Fallback arrays if the target role does not directly match the 10 core roles
const DEFAULT_SKILLS = [
  { name: 'Communication', aliases: ['communication', 'written', 'verbal', 'presentation'] },
  { name: 'Leadership', aliases: ['leadership', 'management', 'led', 'mentoring', 'team building'] },
  { name: 'Problem Solving', aliases: ['problem solving', 'troubleshooting', 'analytical'] },
  { name: 'Collaboration', aliases: ['collaboration', 'teamwork', 'coordination'] },
  { name: 'Project Management', aliases: ['project management', 'planning', 'organization'] },
  { name: 'Git', aliases: ['git', 'version control'] }
];

const DEFAULT_KEYWORDS = [
  { keyword: 'Project Coordination', weight: 4 },
  { keyword: 'Stakeholder Communications', weight: 4 },
  { keyword: 'Cross-functional Collaboration', weight: 4 },
  { keyword: 'Process Optimization', weight: 3 },
  { keyword: 'Data-driven Analytics', weight: 4 },
  { keyword: 'Strategic Planning', weight: 3 },
  { keyword: 'Problem Resolution', weight: 3 }
];

module.exports = {
  ROLE_SKILLS_MAP,
  ROLE_KEYWORDS_MAP,
  DEFAULT_SKILLS,
  DEFAULT_KEYWORDS
};

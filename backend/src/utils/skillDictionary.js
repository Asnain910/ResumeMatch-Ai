'use strict';

/**
 * Canonical skill names (used for display and matching).
 * Sorted longest-first so multi-word skills match before single-word ones.
 */
const SKILLS_RAW = [
  // Programming Languages
  'Shell Scripting','Objective-C','PowerShell','JavaScript','TypeScript','VB.NET',
  'Python','Kotlin','Golang','Fortran','Haskell','Elixir','Clojure','Erlang',
  'Julia','Groovy','Swift','Scala','Ruby','PHP','Dart','Perl','Lua','Java',
  'Rust','COBOL','Ada','Bash','C++','C#','Go','F#','R','C',

  // Web Frontend
  'Tailwind CSS','Material UI','Web Components','WebAssembly','Three.js','D3.js',
  'Next.js','Nuxt.js','Angular','AngularJS','Bootstrap','Svelte','jQuery',
  'Gatsby','Alpine.js','Ember.js','React','Redux','MobX','Webpack','Babel',
  'Vite','SASS','SCSS','LESS','PWA','HTML','CSS','Vue.js',

  // Backend Frameworks
  'Spring Security','Spring Framework','Spring Data','Spring MVC','Spring Boot',
  'Ruby on Rails','ASP.NET Core','Play Framework','ASP.NET','.NET Core','.NET',
  'FastAPI','Express.js','Node.js','NestJS','Hapi.js','Koa.js','Micronaut',
  'Quarkus','Dropwizard','Symfony','CodeIgniter','Laravel','Django','Flask',
  'Strapi','Phoenix','Sinatra','Falcon','Ktor','Gin',

  // Databases
  'Microsoft SQL Server','SQL Server','Apache Cassandra','Apache HBase',
  'PostgreSQL','Elasticsearch','DynamoDB','Firestore','CouchDB','Couchbase',
  'RethinkDB','ScyllaDB','ArangoDB','InfluxDB','MariaDB','Supabase','MongoDB',
  'Cassandra','Memcached','SQLite','HBase','Redis','Neo4j','MySQL','TiDB',
  'Oracle','DB2',

  // ORMs & Query Builders
  'Entity Framework','SQLAlchemy','TypeORM','Sequelize','Hibernate','Mongoose',
  'Prisma','MyBatis','GORM','Dapper','JPA','Knex.js',

  // Cloud Platforms
  'Google Cloud Platform','Amazon Web Services','Microsoft Azure',
  'Alibaba Cloud','DigitalOcean','Oracle Cloud','IBM Cloud',
  'Google Cloud','Cloudflare','Heroku','Vercel','Netlify','Azure','AWS','GCP',

  // AWS Services
  'CloudFormation','CloudWatch','SageMaker','API Gateway',
  'Route 53','Kinesis','Redshift','Cognito','Lambda','Aurora',
  'IAM','VPC','ECS','EKS','RDS','SNS','SQS','EC2','S3','EMR',

  // DevOps & CI/CD
  'Infrastructure as Code','Site Reliability Engineering','GitHub Actions',
  'GitLab CI/CD','Travis CI','CircleCI','Terraform','Kubernetes','DevSecOps',
  'ArgoCD','FluxCD','Spinnaker','Ansible','Jenkins','Docker','Vagrant','Puppet',
  'Chef','Helm','Istio','CI/CD','DevOps','SRE',

  // Messaging & Streaming
  'Apache Pulsar','Google Pub/Sub','Redis Streams','Apache Kafka','RabbitMQ',
  'ActiveMQ','ZooKeeper','Kafka','MQTT','NATS',

  // Big Data & Analytics
  'Apache Airflow','Apache Spark','Apache Flink','Apache Beam',
  'Hadoop','Celery','Presto','Trino','Dask','Hive','Druid','Ray','dbt','ETL',

  // Machine Learning & AI
  'Natural Language Processing','Reinforcement Learning','Computer Vision',
  'Deep Learning','Machine Learning','Neural Networks','scikit-learn',
  'Hugging Face','TensorFlow','LightGBM','CatBoost','XGBoost','PyTorch',
  'Matplotlib','Seaborn','OpenCV','Pandas','NumPy','Keras','NLTK','spaCy',
  'MLflow','Kubeflow','ONNX','BERT','LSTM','CNN','RNN','SVM','GPU Programming',
  'TensorRT','CUDA','OpenCL','GPT','LLM','Transformer',

  // APIs & Protocols
  'OpenID Connect','REST API','WebSocket','GraphQL','Protobuf','WebRTC',
  'OAuth2','OAuth','Swagger','OpenAPI','gRPC','SAML','WSDL','SOAP','JWT',

  // Testing
  'React Testing Library','Integration Testing','Unit Testing','Playwright',
  'Selenium','JMeter','LoadRunner','Locust','Gatling','Cypress','TestNG',
  'Mockito','PHPUnit','RSpec','Jasmine','Postman','Pytest','Mocha','JUnit',
  'Chai','Jest','BDD','TDD','k6',

  // Version Control
  'Bitbucket','Mercurial','ClearCase','Perforce','GitLab','GitHub','SVN','Git',

  // Architecture & Patterns
  'Event-Driven Architecture','Domain-Driven Design','Clean Architecture',
  'SOLID Principles','Design Patterns','Microservices','Serverless',
  'Hexagonal Architecture','CQRS','SOA','MVC','MVVM',

  // Security
  'Penetration Testing','Zero Trust','OWASP','SSL/TLS','Encryption',
  'RBAC','IAM','PKI',

  // Operating Systems & Shell
  'Windows Server','Shell Scripting','PowerShell','Linux','Unix','macOS','Bash','Windows',

  // Embedded & Systems
  'Embedded Systems','Real-Time Systems','High Performance Computing',
  'Parallel Programming','Numerical Methods','Signal Processing',
  'Bare Metal','FreeRTOS','Zephyr OS','Linux Kernel','Device Drivers',
  'RTOS','FPGA','OpenMP','MPI','CUDA','ARM',

  // Mobile
  'Kotlin Multiplatform','Jetpack Compose','React Native','SwiftUI',
  'Flutter','Xamarin','Ionic','Android','iOS',

  // Agile / PM
  'Software Development Life Cycle','Agile methodologies','SAFe Agile',
  'Pair Programming','Code Review','SDLC','Agile','Scrum','Kanban',
  'Waterfall','JIRA','Confluence','Lean',

  // Monitoring / Observability
  'OpenTelemetry','ELK Stack','Prometheus','Grafana','Datadog','Kibana',
  'Logstash','Fluentd','New Relic','PagerDuty','Sentry','Jaeger','Zipkin',
  'Elasticsearch','Nginx','Solr','Apache','HAProxy','Envoy',

  // Networking / Protocols
  'gRPC','REST API','GraphQL','SOAP','JSON','XML','YAML','Avro','Parquet',

  // Paradigms
  'Asynchronous Programming','Concurrent Programming','Functional Programming',
  'Object-Oriented Programming','OOP',

  // Full-stack / domain labels
  'Full Stack Development','Frontend Development','Backend Development',
  'Responsive Design','UI/UX Design','Web Development','Data Engineering',
  'Data Science','Data Analysis','Data Visualization','UI/UX',

  // Tools
  'Maven','Gradle','npm','yarn','ESLint','Prettier','Postman','Insomnia',
  'Tomcat','Jetty','WASM','SciPy','Boto3','FFmpeg',

  // Game dev
  'Unreal Engine','OpenGL','Vulkan','DirectX','WebGL','Unity',

  // SQL dialects
  'PL/SQL','T-SQL','NoSQL','SQL',

  // Specific tech from JDs
  'Microservices','REST API','Full Stack','TypeScript',
  'TS/SCI','Security Clearance',
];

// Deduplicate and sort longest first for greedy matching
const SKILLS = [...new Set(SKILLS_RAW)].sort((a, b) => b.length - a.length);

/**
 * Alias map: lowercase alias → canonical skill name
 */
const SKILL_ALIASES = {
  'js': 'JavaScript', 'javascript': 'JavaScript',
  'ts': 'TypeScript', 'typescript': 'TypeScript',
  'py': 'Python', 'python': 'Python',
  'golang': 'Go', 'go lang': 'Go', 'go language': 'Go',
  'c sharp': 'C#', 'c-sharp': 'C#',
  'dotnet': '.NET', 'dot net': '.NET', 'dot-net': '.NET',
  '.net core': '.NET Core', 'aspnet': 'ASP.NET', 'asp net': 'ASP.NET', 'asp.net': 'ASP.NET',
  'k8s': 'Kubernetes', 'kube': 'Kubernetes',
  'ml': 'Machine Learning', 'dl': 'Deep Learning',
  'nlp': 'Natural Language Processing',
  'cv': 'Computer Vision',
  'tf': 'TensorFlow', 'tensorflow': 'TensorFlow',
  'sklearn': 'scikit-learn', 'sk-learn': 'scikit-learn', 'scikit learn': 'scikit-learn',
  'pytorch': 'PyTorch', 'torch': 'PyTorch',
  'react.js': 'React', 'reactjs': 'React', 'react js': 'React',
  'vue': 'Vue.js', 'vuejs': 'Vue.js', 'vue js': 'Vue.js',
  'angular js': 'AngularJS', 'angularjs': 'AngularJS',
  'node': 'Node.js', 'nodejs': 'Node.js', 'node js': 'Node.js',
  'express js': 'Express.js', 'expressjs': 'Express.js',
  'next js': 'Next.js', 'nextjs': 'Next.js',
  'nuxt js': 'Nuxt.js', 'nuxtjs': 'Nuxt.js',
  'nest js': 'NestJS', 'nestjs': 'NestJS',
  'postgres': 'PostgreSQL', 'psql': 'PostgreSQL', 'pgsql': 'PostgreSQL', 'postgresql': 'PostgreSQL',
  'mongo': 'MongoDB', 'mongodb': 'MongoDB',
  'elastic search': 'Elasticsearch', 'elasticsearch': 'Elasticsearch',
  'mssql': 'SQL Server', 'microsoft sql': 'SQL Server', 'sql server': 'SQL Server',
  'dynamodb': 'DynamoDB', 'dynamo db': 'DynamoDB',
  'amazon web services': 'AWS', 'amazon aws': 'AWS',
  'gcp': 'Google Cloud', 'google cloud platform': 'Google Cloud',
  'microsoft azure': 'Azure',
  'spring': 'Spring Boot', 'springboot': 'Spring Boot', 'spring-boot': 'Spring Boot',
  'rest': 'REST API', 'restful': 'REST API', 'restful api': 'REST API', 'rest apis': 'REST API', 'rest api': 'REST API',
  'graphql': 'GraphQL', 'grpc': 'gRPC',
  'protobuf': 'Protobuf', 'protocol buffer': 'Protobuf', 'protocol buffers': 'Protobuf',
  'websocket': 'WebSocket', 'web socket': 'WebSocket',
  'jwt': 'JWT', 'oauth2': 'OAuth2', 'oauth 2': 'OAuth2',
  'openid': 'OpenID Connect',
  'microservice': 'Microservices', 'micro services': 'Microservices', 'micro-services': 'Microservices',
  'cicd': 'CI/CD', 'ci cd': 'CI/CD', 'continuous integration': 'CI/CD', 'continuous delivery': 'CI/CD',
  'devops': 'DevOps', 'dev ops': 'DevOps',
  'sre': 'Site Reliability Engineering',
  'iac': 'Infrastructure as Code',
  'apache kafka': 'Kafka', 'kafka': 'Kafka',
  'rabbitmq': 'RabbitMQ', 'rabbit mq': 'RabbitMQ',
  'activemq': 'ActiveMQ', 'active mq': 'ActiveMQ',
  'zookeeper': 'ZooKeeper',
  'spark': 'Apache Spark', 'apache spark': 'Apache Spark',
  'flink': 'Apache Flink', 'apache flink': 'Apache Flink',
  'airflow': 'Apache Airflow', 'apache airflow': 'Apache Airflow',
  'hadoop': 'Hadoop', 'hive': 'Hive', 'presto': 'Presto', 'trino': 'Trino',
  'hpc': 'High Performance Computing', 'mpi': 'MPI', 'openmp': 'OpenMP',
  'cuda': 'CUDA', 'fpga': 'FPGA', 'rtos': 'RTOS', 'arm': 'ARM',
  'junit': 'JUnit', 'jest': 'Jest', 'pytest': 'Pytest', 'mocha': 'Mocha',
  'cypress': 'Cypress', 'selenium': 'Selenium', 'playwright': 'Playwright',
  'postman': 'Postman', 'jmeter': 'JMeter',
  'git': 'Git', 'github': 'GitHub', 'gitlab': 'GitLab', 'bitbucket': 'Bitbucket', 'svn': 'SVN',
  'jira': 'JIRA', 'confluence': 'Confluence',
  'agile': 'Agile', 'scrum': 'Scrum', 'kanban': 'Kanban',
  'tdd': 'TDD', 'bdd': 'BDD', 'sdlc': 'SDLC',
  'oop': 'OOP', 'object oriented': 'OOP', 'object-oriented': 'OOP',
  'linux': 'Linux', 'unix': 'Unix', 'bash': 'Bash',
  'shell': 'Shell Scripting', 'powershell': 'PowerShell',
  'nginx': 'Nginx', 'apache': 'Apache',
  'prometheus': 'Prometheus', 'grafana': 'Grafana', 'kibana': 'Kibana',
  'logstash': 'Logstash', 'elk': 'ELK Stack', 'elk stack': 'ELK Stack',
  'android': 'Android', 'ios': 'iOS', 'react native': 'React Native',
  'flutter': 'Flutter', 'swiftui': 'SwiftUI',
  'unity': 'Unity', 'unreal': 'Unreal Engine', 'opengl': 'OpenGL', 'webgl': 'WebGL',
  'sql': 'SQL', 'nosql': 'NoSQL', 'plsql': 'PL/SQL', 'pl/sql': 'PL/SQL', 'tsql': 'T-SQL', 't-sql': 'T-SQL',
  'yaml': 'YAML', 'json': 'JSON', 'xml': 'XML', 'avro': 'Avro', 'parquet': 'Parquet',
  'pandas': 'Pandas', 'numpy': 'NumPy', 'matplotlib': 'Matplotlib',
  'seaborn': 'Seaborn', 'opencv': 'OpenCV', 'nltk': 'NLTK', 'spacy': 'spaCy',
  'bert': 'BERT', 'xgboost': 'XGBoost', 'lightgbm': 'LightGBM', 'catboost': 'CatBoost',
  'random forest': 'Random Forest', 'svm': 'SVM', 'cnn': 'CNN', 'rnn': 'RNN', 'lstm': 'LSTM',
  'full stack': 'Full Stack Development', 'fullstack': 'Full Stack Development',
  'frontend': 'Frontend Development', 'front-end': 'Frontend Development',
  'backend': 'Backend Development', 'back-end': 'Backend Development',
  'ui/ux': 'UI/UX', 'uiux': 'UI/UX', 'ui ux': 'UI/UX',
  'maven': 'Maven', 'gradle': 'Gradle',
  'docker swarm': 'Docker', 'container': 'Docker', 'containerization': 'Docker',
  'kubernetes cluster': 'Kubernetes',
  'c/c++': 'C++', 'c, c++': 'C++',
  'fortran': 'Fortran', 'cobol': 'COBOL',
  'signal processing': 'Signal Processing',
  'image processing': 'Computer Vision',
  'embedded system': 'Embedded Systems',
  'real time': 'Real-Time Systems', 'real-time': 'Real-Time Systems',
  'high performance computing': 'High Performance Computing',
  'parallel programming': 'Parallel Programming',
  'numerical methods': 'Numerical Methods',
  'ddd': 'Domain-Driven Design',
  'solid': 'SOLID Principles',
  'design pattern': 'Design Patterns',
  'event driven': 'Event-Driven Architecture',
  'event-driven': 'Event-Driven Architecture',
  'data science': 'Data Science',
  'data engineering': 'Data Engineering',
  'data analysis': 'Data Analysis',
  'machine-learning': 'Machine Learning',
  'deep-learning': 'Deep Learning',
};

// Build a Set of lowercase canonical skills for quick lookup
const SKILLS_LOWER_SET = new Set(SKILLS.map(s => s.toLowerCase()));

module.exports = { SKILLS, SKILL_ALIASES, SKILLS_LOWER_SET };

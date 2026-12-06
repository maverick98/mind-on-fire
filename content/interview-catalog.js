const interviewLevels = ["Foundation", "Hard", "Expert"];
const interviews = {
  kafka: { name: "Kafka", skills: kafkaInterviewSkills, designs: kafkaDesignInterviews },
  redis: { name: "Redis", skills: redisInterviewSkills, designs: redisDesignInterviews },
  realtime: { name: "SSE and WebSocket", back: "#lesson-15", skills: realtimeInterviewSkills, designs: realtimeDesignInterviews },
  "load-balancing": { name: "Load Balancing", skills: loadBalancingInterviewSkills, designs: loadBalancingDesignInterviews },
  rabbitmq: { name: "RabbitMQ", skills: rabbitmqInterviewSkills, designs: rabbitmqDesignInterviews },
  jms: { name: "JMS / Jakarta Messaging", skills: jmsInterviewSkills, designs: jmsDesignInterviews },
  mdb: { name: "Message-Driven Beans", skills: mdbInterviewSkills, designs: mdbDesignInterviews },
  memcached: { name: "Memcached", skills: memcachedInterviewSkills, designs: memcachedDesignInterviews },
  "performance-diagnosis": performanceDiagnosisPractice,
  "compiler-graphs": compilerGraphPractice,
  "ai-reliability": aiReliabilityPractice,
  "clock-order": clockOrderingPractice,
  quantum: quantumPractice
};

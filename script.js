if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const resumeForm = document.getElementById('resume-form');
const resumeFile = document.getElementById('resume-file');
const resumeInput = document.getElementById('resume-input');
const atsScore = document.getElementById('ats-score');
const clarityScore = document.getElementById('clarity-score');
const impactScore = document.getElementById('impact-score');
const matcherCount = document.getElementById('matcher-count');
const matcherGrid = document.getElementById('matcher-grid');
const recommendationsSection = document.getElementById('recommendations-section');
const recommendationsList = document.getElementById('recommendations-list');

const recommendationsDatabase = {
  'Software Engineering': {
    strengths: [
      'Highlight your programming languages and frameworks used',
      'Showcase your best projects with metrics and impact',
      'Include open-source contributions if applicable'
    ],
    improvements: [
      'Add more technical certifications or achievements',
      'Include specific performance metrics for projects',
      'Detail your experience with cloud platforms (AWS, Azure, GCP)'
    ]
  },
  'Product Management': {
    strengths: [
      'Emphasize your impact on product metrics and growth',
      'Showcase cross-functional leadership experience',
      'Include data-driven decision making examples'
    ],
    improvements: [
      'Add more quantifiable business results',
      'Detail your approach to user research and validation',
      'Include experience with analytics and A/B testing'
    ]
  },
  'Data Science': {
    strengths: [
      'Highlight ML models and their business impact',
      'Showcase statistical analysis and insights',
      'Include data visualization and communication skills'
    ],
    improvements: [
      'Add more technical depth on algorithms used',
      'Include experience with big data tools and platforms',
      'Detail your approach to data preprocessing and feature engineering'
    ]
  },
  'Design & UX': {
    strengths: [
      'Showcase your design portfolio and case studies',
      'Include user research and testing methodologies',
      'Highlight design system contributions'
    ],
    improvements: [
      'Add more specific UX metrics and improvements made',
      'Detail your prototyping and testing process',
      'Include collaboration with engineering and product teams'
    ]
  },
  'Marketing': {
    strengths: [
      'Highlight campaign performance and ROI',
      'Showcase content creation and audience growth',
      'Include data-driven strategy examples'
    ],
    improvements: [
      'Add more specific metrics and KPIs',
      'Detail your marketing automation experience',
      'Include multi-channel campaign examples'
    ]
  },
};

resumeFile?.addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await extractTextFromFile(file);
    resumeInput.value = text;
  } catch (error) {
    console.error('Error reading file:', error);
    alert('Error reading file. Please try again or paste text manually.');
  }
});

async function extractTextFromFile(file) {
  const fileType = file.type;

  if (fileType === 'text/plain') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  } else if (fileType === 'application/pdf') {
    return await extractPdfText(file);
  } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return await extractDocxText(file);
  } else {
    throw new Error('Unsupported file type');
  }
}

async function extractPdfText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof pdfjsLib !== 'undefined') {
          const pdf = await pdfjsLib.getDocument({ data: reader.result }).promise;
          let text = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            text += content.items.map(item => item.str).join('');
          }
          resolve(text);
        } else {
          resolve(file.name + ' (PDF parsing requires pdf.js library)');
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

async function extractDocxText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof mammoth !== 'undefined') {
          const result = await mammoth.extractRawText({ arrayBuffer: reader.result });
          resolve(result.value);
        } else {
          resolve(file.name + ' (DOCX parsing requires mammoth library)');
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

resumeForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const resumeText = document.getElementById('resume-input').value.trim();
  const jobType = document.getElementById('job-type').value;
  if (!resumeText) {
    alert('Please paste your resume text to analyze it.');
    return;
  }

  const scoreBase = Math.min(95, Math.max(60, Math.floor(resumeText.length / 12)));
  const ats = Math.min(100, scoreBase + getRandomInt(-8, 8));
  const clarity = Math.min(100, scoreBase + getRandomInt(-12, 10));
  const impact = Math.min(100, scoreBase + getRandomInt(-15, 12));

  animateCircularProgress('ats-circle', ats);
  animateCircularProgress('clarity-circle', clarity);
  animateCircularProgress('impact-circle', impact);
  animateScore(atsScore, ats);
  animateScore(clarityScore, clarity);
  animateScore(impactScore, impact);
  updateMatcherCards(jobType, resumeText);
  generateRecommendations(jobType, ats, clarity, impact);
});

function animateCircularProgress(circleId, percentage) {
  const circle = document.getElementById(circleId);
  if (!circle) return;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (percentage / 100) * circumference;
  
  circle.style.strokeDashoffset = circumference;
  setTimeout(() => {
    circle.style.strokeDashoffset = offset;
  }, 100);
}

function generateRecommendations(jobType, ats, clarity, impact) {
  const recommendations = recommendationsDatabase[jobType] || recommendationsDatabase['Software Engineering'];
  const avgScore = (ats + clarity + impact) / 3;
  
  const topRecommendations = [];
  
  // Add recommendations based on weak areas
  if (ats < 75) {
    topRecommendations.push({
      icon: '📄',
      title: 'Improve ATS Score',
      desc: 'Add more keywords and use clear formatting for better parsing'
    });
  }
  
  if (clarity < 75) {
    topRecommendations.push({
      icon: '✨',
      title: 'Enhance Clarity',
      desc: 'Use clear section headers, bullet points, and concise descriptions'
    });
  }
  
  if (impact < 75) {
    topRecommendations.push({
      icon: '⚡',
      title: 'Add More Impact',
      desc: 'Include quantifiable results and achievements with metrics'
    });
  }
  
  // Add role-specific suggestions
  if (avgScore < 80) {
    const improvements = recommendations.improvements;
    topRecommendations.push({
      icon: '🎯',
      title: improvements[0],
      desc: 'Focus on this area to strengthen your profile'
    });
  }
  
  // Add strengths if score is good
  if (avgScore >= 70) {
    const strengths = recommendations.strengths;
    topRecommendations.push({
      icon: '💪',
      title: 'Your Strengths',
      desc: strengths[0]
    });
  }
  
  // Always add a top action
  topRecommendations.push({
    icon: '🚀',
    title: 'Quick Win',
    desc: 'Proofread your resume and check for spelling/grammar errors'
  });
  
  // Populate the recommendations section
  recommendationsList.innerHTML = topRecommendations.map(rec => `
    <div class="recommendation-item">
      <div class="recommendation-icon">${rec.icon}</div>
      <div class="recommendation-content">
        <strong>${rec.title}</strong>
        <p>${rec.desc}</p>
      </div>
    </div>
  `).join('');
  
  recommendationsSection.style.display = 'block';
}

function updateMatcherCards(jobType, resumeText) {
  const suggestions = getIndiaJobSuggestions(jobType, resumeText);
  if (!matcherGrid) return;

  const cards = Array.from(matcherGrid.querySelectorAll('.match-card'));
  cards.forEach((card, index) => {
    const item = suggestions[index];
    if (!item) return;
    card.querySelector('h3').textContent = item.title;
    card.querySelector('p').textContent = `${item.description} Location: ${item.location}.`;
    card.querySelector('.match-footer span').textContent = `Match ${item.match}%`;
    const badge = card.querySelector('.match-badge');
    badge.textContent = item.badge;
    badge.classList.toggle('accent', item.accent);
    const applyLink = card.querySelector('.apply-link');
    if (applyLink) {
      applyLink.href = item.applyUrl;
      applyLink.textContent = item.applyText || 'Apply Now';
    }
  });

  matcherCount.textContent = `${suggestions.length} roles matched`;
}

function getIndiaJobSuggestions(jobType, resumeText) {
  const templates = {
    'Software Engineering': [
      {
        title: 'Senior Full-Stack Engineer',
        description: 'Work with cloud-native products and distributed teams using React and Node.js.',
        location: 'Bengaluru, India',
        match: 96,
        badge: 'High Fit',
        accent: true,
        applyUrl: 'https://www.naukri.com/senior-full-stack-engineer-jobs-in-bengaluru',
      },
      {
        title: 'AI Product Engineer',
        description: 'Build intelligent automation features for enterprise HR and recruitment workflows.',
        location: 'Hyderabad, India',
        match: 91,
        badge: 'Target',
        accent: false,
        applyUrl: 'https://www.naukri.com/ai-product-engineer-jobs-in-hyderabad',
      },
      {
        title: 'Platform Engineer',
        description: 'Scale resilient cloud infrastructure with focus on performance and security.',
        location: 'Pune, India',
        match: 88,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/platform-engineer-jobs-in-pune',
      },
      {
        title: 'Software Engineering Intern',
        description: 'Paid internship focused on building product features, debugging, and collaborating with senior engineers.',
        location: 'Bengaluru, India',
        match: 84,
        badge: 'Internship',
        accent: false,
        applyUrl: 'https://www.naukri.com/software-engineering-internship-jobs-in-bengaluru',
      },
      {
        title: 'Junior Cloud Developer',
        description: 'Entry-level role supporting cloud services, deployment automation, and platform reliability.',
        location: 'Pune, India',
        match: 82,
        badge: 'Useful',
        accent: false,
        applyUrl: 'https://www.naukri.com/junior-cloud-developer-jobs-in-pune',
      },
      {
        title: 'Associate QA Engineer',
        description: 'Support release quality with automation testing and reporting for product teams.',
        location: 'Hyderabad, India',
        match: 80,
        badge: 'Internship',
        accent: false,
        applyUrl: 'https://www.naukri.com/associate-qa-engineer-jobs-in-hyderabad',
      },
    ],
    'Product Management': [
      {
        title: 'Senior Product Manager',
        description: 'Lead roadmap strategy for AI-powered hiring and career solutions.',
        location: 'Mumbai, India',
        match: 94,
        badge: 'High Fit',
        accent: true,
        applyUrl: 'https://www.naukri.com/senior-product-manager-jobs-in-mumbai',
      },
      {
        title: 'Product Lead - Talent Tech',
        description: 'Own product delivery for next-gen talent recommendation systems.',
        location: 'Delhi, India',
        match: 89,
        badge: 'Target',
        accent: false,
        applyUrl: 'https://www.naukri.com/product-lead-jobs-in-delhi',
      },
      {
        title: 'Associate Director of Product',
        description: 'Drive cross-functional initiatives for candidate engagement and analytics.',
        location: 'Bengaluru, India',
        match: 85,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/associate-director-product-jobs-in-bengaluru',
      },
      {
        title: 'Product Management Intern',
        description: 'Gain hands-on experience with product discovery and user research for a growth team.',
        location: 'Mumbai, India',
        match: 83,
        badge: 'Internship',
        accent: false,
        applyUrl: 'https://www.naukri.com/product-management-internship-jobs-in-mumbai',
      },
      {
        title: 'Junior Business Analyst',
        description: 'Support product decisions with market research, onboarding, and customer insights.',
        location: 'Delhi, India',
        match: 81,
        badge: 'Useful',
        accent: false,
        applyUrl: 'https://www.naukri.com/junior-business-analyst-jobs-in-delhi',
      },
      {
        title: 'Associate Product Strategist',
        description: 'Help define go-to-market plans and product positioning for recruiting software.',
        location: 'Bengaluru, India',
        match: 80,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/associate-product-strategist-jobs-in-bengaluru',
      },
    ],
    'Data Science': [
      {
        title: 'Lead Data Scientist',
        description: 'Design predictive models for hiring fit and career trajectory insights.',
        location: 'Bengaluru, India',
        match: 95,
        badge: 'High Fit',
        accent: true,
        applyUrl: 'https://www.naukri.com/lead-data-scientist-jobs-in-bengaluru',
      },
      {
        title: 'Machine Learning Engineer',
        description: 'Develop recommendation systems using NLP and user analytics.',
        location: 'Chennai, India',
        match: 90,
        badge: 'Target',
        accent: false,
        applyUrl: 'https://www.naukri.com/machine-learning-engineer-jobs-in-chennai',
      },
      {
        title: 'Analytics Lead',
        description: 'Translate resume and market data into actionable talent signals.',
        location: 'Gurugram, India',
        match: 86,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/analytics-lead-jobs-in-gurugram',
      },
      {
        title: 'Data Science Intern',
        description: 'Hands-on internship in analytics and model building for recruiting and career matching datasets.',
        location: 'Bengaluru, India',
        match: 87,
        badge: 'Internship',
        accent: false,
        applyUrl: 'https://www.naukri.com/data-science-internship-jobs-in-bengaluru',
      },
      {
        title: 'Associate BI Analyst',
        description: 'Help deliver reporting and dashboards for talent acquisition metrics.',
        location: 'Chennai, India',
        match: 82,
        badge: 'Useful',
        accent: false,
        applyUrl: 'https://www.naukri.com/associate-bi-analyst-jobs-in-chennai',
      },
      {
        title: 'Research Analyst',
        description: 'Support data-driven product stories with research and statistical modeling.',
        location: 'Gurugram, India',
        match: 80,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/research-analyst-jobs-in-gurugram',
      },
    ],
    'Design & UX': [
      {
        title: 'Senior UX Researcher',
        description: 'Shape candidate experiences for career platforms and job search tools.',
        location: 'Bengaluru, India',
        match: 92,
        badge: 'High Fit',
        accent: true,
        applyUrl: 'https://www.naukri.com/senior-ux-researcher-jobs-in-bengaluru',
      },
      {
        title: 'Product Designer',
        description: 'Create polished interfaces for resume and job matching journeys.',
        location: 'Mumbai, India',
        match: 88,
        badge: 'Target',
        accent: false,
        applyUrl: 'https://www.naukri.com/product-designer-jobs-in-mumbai',
      },
      {
        title: 'UX Lead',
        description: 'Improve candidate conversion and application clarity across products.',
        location: 'Hyderabad, India',
        match: 84,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/ux-lead-jobs-in-hyderabad',
      },
      {
        title: 'UX Internship',
        description: 'Support user research, wireframing, and usability testing in a fast-paced design team.',
        location: 'Bengaluru, India',
        match: 86,
        badge: 'Internship',
        accent: false,
        applyUrl: 'https://www.naukri.com/ux-internship-jobs-in-bengaluru',
      },
      {
        title: 'Junior Visual Designer',
        description: 'Create motion graphics and digital assets for product marketing and growth campaigns.',
        location: 'Mumbai, India',
        match: 81,
        badge: 'Useful',
        accent: false,
        applyUrl: 'https://www.naukri.com/junior-visual-designer-jobs-in-mumbai',
      },
      {
        title: 'Product Design Associate',
        description: 'Assist senior designers in delivering UI patterns for recruitment workflows.',
        location: 'Hyderabad, India',
        match: 79,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/product-design-associate-jobs-in-hyderabad',
      },
    ],
    Marketing: [
      {
        title: 'Growth Marketing Lead',
        description: 'Own go-to-market campaigns for AI hiring products across India.',
        location: 'Mumbai, India',
        match: 90,
        badge: 'High Fit',
        accent: true,
        applyUrl: 'https://www.naukri.com/growth-marketing-lead-jobs-in-mumbai',
      },
      {
        title: 'Content Strategist',
        description: 'Craft compelling career content for job seekers and recruiters.',
        location: 'Delhi, India',
        match: 86,
        badge: 'Target',
        accent: false,
        applyUrl: 'https://www.naukri.com/content-strategist-jobs-in-delhi',
      },
      {
        title: 'Performance Marketing Manager',
        description: 'Drive acquisition and conversion for job matching platforms.',
        location: 'Bengaluru, India',
        match: 82,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/performance-marketing-manager-jobs-in-bengaluru',
      },
      {
        title: 'Digital Marketing Intern',
        description: 'Support campaign execution, analytics, and messaging across social and search channels.',
        location: 'Delhi, India',
        match: 85,
        badge: 'Internship',
        accent: false,
        applyUrl: 'https://www.naukri.com/digital-marketing-internship-jobs-in-delhi',
      },
      {
        title: 'Assistant Brand Manager',
        description: 'Help execute brand strategy and positioning for talent products.',
        location: 'Mumbai, India',
        match: 80,
        badge: 'Useful',
        accent: false,
        applyUrl: 'https://www.naukri.com/assistant-brand-manager-jobs-in-mumbai',
      },
      {
        title: 'Marketing Analyst',
        description: 'Monitor campaign performance and recommend next-step improvements.',
        location: 'Bengaluru, India',
        match: 78,
        badge: 'Growth',
        accent: false,
        applyUrl: 'https://www.naukri.com/marketing-analyst-jobs-in-bengaluru',
      },
    ],
  };

  const base = templates[jobType] || templates['Software Engineering'];
  return base.map((job) => {
    const extraScore = resumeText.toLowerCase().includes('india') ? 2 : 0;
    const match = Math.min(100, job.match + extraScore);
    return { ...job, match };
  });
}

function animateScore(element, target) {
  let current = 0;
  element.textContent = '0%';
  const interval = setInterval(() => {
    current += 4;
    if (current >= target) {
      current = target;
      clearInterval(interval);
    }
    element.textContent = `${current}%`;
  }, 25);
}

function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

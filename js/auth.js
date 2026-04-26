document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Users DB if empty
    if (!localStorage.getItem('users')) {
        const initialUsers = {
            'admin@email.com': {
                email: 'admin@email.com',
                password: 'admin',
                fname: 'Lisa',
                lname: 'Naik',
                headline: 'Senior UX Designer · Open to opportunities',
                phone: '+91 3749264819',
                location: 'Goa, India',
                website: 'lisanaik.design',
                about: 'Passionate product designer with 7 years of experience crafting digital experiences for SaaS and fintech products. I love turning complex problems into elegant, user-centred solutions.',
                role: 'Product / UX Designer',
                mode: 'Remote / Hybrid',
                minsal: 120000,
                maxsal: 150000,
                skills: 'Figma, UX Research, Design Systems, Prototyping, Accessibility, Motion Design, Framer, HTML/CSS, Data Analysis',
                isAdmin: true
            }
        };
        localStorage.setItem('users', JSON.stringify(initialUsers));
    }

    const currentUserEmail = localStorage.getItem('currentUser');
    let users = {};
    try {
        users = JSON.parse(localStorage.getItem('users')) || {};
    } catch(e) {
        users = {};
    }
    const currentUser = currentUserEmail ? users[currentUserEmail] : null;

    // 2. Update Navigation
    // We look for elements that act as login button
    const loginBtn = document.querySelector('.btn-primary') || document.querySelector('a[href="login.html"].btn-primary') || document.querySelector('.nav-login-btn');
    
    if (loginBtn && window.location.pathname.indexOf('login.html') === -1) {
        if (currentUser) {
            loginBtn.textContent = 'Logout';
            loginBtn.href = '#';
            loginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('currentUser');
                localStorage.removeItem('isNewUser');
                window.location.href = 'login.html';
            });
        } else {
            loginBtn.textContent = 'Login';
            loginBtn.href = 'login.html';
        }
    }

    // 3. Update Profile Nav Link for New Users
    const profileLinks = document.querySelectorAll('a[href="profile.html"]');
    const isNewUser = localStorage.getItem('isNewUser');
    if (isNewUser === 'true' && currentUser) {
        profileLinks.forEach(link => {
            // Add a small popup badge
            link.style.position = 'relative';
            const badge = document.createElement('span');
            badge.textContent = 'Update your profile';
            badge.style.position = 'absolute';
            badge.style.top = '-15px';
            badge.style.right = '-80px';
            badge.style.background = '#ff4d4f';
            badge.style.color = '#fff';
            badge.style.fontSize = '10px';
            badge.style.padding = '2px 6px';
            badge.style.borderRadius = '10px';
            badge.style.whiteSpace = 'nowrap';
            badge.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
            link.appendChild(badge);
        });
    }

    // 4. Handle Login Page
    if (window.location.pathname.indexOf('login.html') > -1 || window.location.pathname.endsWith('/login')) {
        const form = document.querySelector('form');
        if (form) {
            // Remove the inline onsubmit="return false;" from html so our listener works
            form.removeAttribute("onsubmit");
            
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const emailInput = form.querySelector('input[type="email"]');
                const passInput = form.querySelector('input[type="password"]');
                const email = emailInput.value.trim();
                const pass = passInput.value;

                let userDb = JSON.parse(localStorage.getItem('users')) || {};
                
                const roleInput = form.querySelector('#user-role');
                const selectedRole = roleInput ? roleInput.value : '';

                if (userDb[email]) {
                    // Exists
                    if (userDb[email].password !== pass) {
                        alert("Incorrect password!");
                        return false;
                    }
                    localStorage.setItem('currentUser', email);
                    localStorage.setItem('isNewUser', 'false');
                } else {
                    if (roleInput && !selectedRole) {
                        alert("Please select a User Role (Job Seeker / Employer)");
                        return false;
                    }
                    // Create new user
                    userDb[email] = {
                        email: email,
                        password: pass,
                        accountType: selectedRole || 'jobseeker',
                        fname: 'New',
                        lname: 'User',
                        headline: 'Add your headline',
                        phone: '',
                        location: '',
                        website: '',
                        about: 'Write something about yourself.',
                        role: '',
                        mode: '',
                        minsal: 0,
                        maxsal: 0,
                        skills: '',
                        isAdmin: false
                    };
                    localStorage.setItem('users', JSON.stringify(userDb));
                    localStorage.setItem('currentUser', email);
                    localStorage.setItem('isNewUser', 'true');
                }
                window.location.href = 'index.html';
            });
        }
    }

    // 5. Handle Profile Page
    if (window.location.pathname.indexOf('profile.html') > -1) {
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }

        // If they visit profile, they've seen the message, remove isNewUser
        if (isNewUser === 'true') {
            localStorage.setItem('isNewUser', 'false');
            // Remove badges if any
            profileLinks.forEach(link => {
                const b = link.querySelector('span');
                if(b) b.remove();
            });
        }

        // Populate fields
        document.getElementById('profile-name').textContent = `${currentUser.fname} ${currentUser.lname}`;
        document.getElementById('profile-headline').textContent = currentUser.headline;
        document.getElementById('profile-email').textContent = currentUser.email;
        document.getElementById('profile-phone').textContent = currentUser.phone;
        document.getElementById('profile-location').textContent = currentUser.location;
        
        const websiteEl = document.getElementById('profile-website');
        websiteEl.textContent = currentUser.website || 'No website';
        if (currentUser.website) {
            websiteEl.href = currentUser.website.startsWith('http') ? currentUser.website : 'https://' + currentUser.website;
        }

        document.getElementById('profile-about').textContent = currentUser.about;
        document.getElementById('profile-role').textContent = currentUser.role || 'Not specified';
        document.getElementById('profile-mode').textContent = currentUser.mode || 'Not specified';
        
        const kFormatter = num => {
            if (!num) return '0';
            if(num >= 1000) return Math.floor(num/1000) + 'k';
            return num;
        };
        document.getElementById('profile-salary').textContent = `$${kFormatter(currentUser.minsal)} – $${kFormatter(currentUser.maxsal)}/yr`;

        const skillsContainer = document.getElementById('profile-skills');
        if (skillsContainer) {
            skillsContainer.innerHTML = '';
            if (currentUser.skills) {
                currentUser.skills.split(',').forEach(skill => {
                    if (skill.trim()) {
                        const span = document.createElement('span');
                        span.className = 'tag';
                        span.textContent = skill.trim();
                        skillsContainer.appendChild(span);
                    }
                });
            } else {
                skillsContainer.innerHTML = '<span class="tag">No skills added</span>';
            }
        }

        // Populate Modal Inputs
        const ifExists = (id, val) => { const el = document.getElementById(id); if(el) el.value = val; };
        ifExists('input-fname', currentUser.fname);
        ifExists('input-lname', currentUser.lname);
        ifExists('input-headline', currentUser.headline);
        ifExists('input-email', currentUser.email);
        ifExists('input-phone', currentUser.phone || '');
        ifExists('input-location', currentUser.location || '');
        ifExists('input-website', currentUser.website || '');
        ifExists('input-about', currentUser.about || '');
        ifExists('input-role', currentUser.role || '');
        ifExists('input-mode', currentUser.mode || 'Remote / Hybrid');
        ifExists('input-minsal', currentUser.minsal || 0);
        ifExists('input-maxsal', currentUser.maxsal || 0);
        ifExists('input-skills', currentUser.skills || '');

        // Override saveProfile
        window.saveProfile = function() {
            currentUser.fname = document.getElementById('input-fname').value;
            currentUser.lname = document.getElementById('input-lname').value;
            currentUser.headline = document.getElementById('input-headline').value;
            // Prevent changing email to avoid key mismatches or handle it
            // currentUser.email = document.getElementById('input-email').value; 
            currentUser.phone = document.getElementById('input-phone').value;
            currentUser.location = document.getElementById('input-location').value;
            currentUser.website = document.getElementById('input-website').value;
            currentUser.about = document.getElementById('input-about').value;
            currentUser.role = document.getElementById('input-role').value;
            currentUser.mode = document.getElementById('input-mode').value;
            currentUser.minsal = document.getElementById('input-minsal').value;
            currentUser.maxsal = document.getElementById('input-maxsal').value;
            currentUser.skills = document.getElementById('input-skills').value;

            // Save to DB
            users[currentUser.email] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
            
            // Close modal & update UI without reloading to be smooth
            if(typeof closeModal === 'function') closeModal();
            window.location.reload();
        };

        // If Admin, show "Admin DB" section
        if (currentUser.isAdmin) {
            const adminSection = document.createElement('div');
            adminSection.className = 'card';
            adminSection.style.marginTop = '20px';
            adminSection.style.gridColumn = '1 / -1';
            
            let html = '<div class="card-title" style="color: #00e5c8; font-size: 16px; margin-bottom: 15px;">Admin Dashboard - LocalStorage Users</div>';
            html += '<div style="overflow-x:auto;"><table style="width:100%; text-align:left; color:#e8f4f2; font-size:13px; border-collapse: collapse;">';
            html += '<tr style="border-bottom:1px solid rgba(0, 229, 200, 0.3);"><th style="padding:10px;">Email</th><th>Name</th><th>Account Type</th><th>Admin</th></tr>';
            
            for (let email in users) {
                const u = users[email];
                const displayType = u.isAdmin ? 'Admin' : (u.accountType === 'employer' ? 'Employer' : 'Job Seeker');
                html += `<tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                    <td style="padding:10px;">${u.email}</td>
                    <td>${u.fname} ${u.lname}</td>
                    <td>${displayType}</td>
                    <td>${u.isAdmin ? '<strong style="color:#00e5c8;">Yes</strong>' : 'No'}</td>
                </tr>`;
            }
            html += '</table></div>';
            adminSection.innerHTML = html;

            const twoCol = document.querySelector('.two-col');
            if (twoCol) {
                twoCol.appendChild(adminSection);
            }
        }
    }
    
});

const roleSkillsMap = {

    // 🌐 WEB DEVELOPMENT
    "web developer": [
        "HTML", "CSS", "JavaScript", "TypeScript",
        "React", "Next.js", "Vue.js", "Angular",
        "Node.js", "Express.js", "MongoDB", "MySQL",
        "REST APIs", "GraphQL", "Tailwind CSS",
        "Bootstrap", "Git", "GitHub", "Webpack",
        "Authentication (JWT)", "Web Security"
    ],
    "frontend": [
        "HTML", "CSS", "JavaScript", "React", "Vue", "Angular",
        "Tailwind CSS", "SASS", "Responsive Design",
        "Framer Motion", "UI/UX", "Accessibility"
    ],
    "backend": [
        "Node.js", "Express", "Django", "Spring Boot",
        "REST APIs", "GraphQL", "Authentication",
        "Database Design", "MySQL", "MongoDB", "Redis"
    ],
    "full stack": [
        "React", "Node.js", "MongoDB", "Express",
        "Next.js", "TypeScript", "REST APIs",
        "DevOps Basics", "Docker"
    ],

    // 📱 APP DEVELOPMENT
    "app developer": [
        "Flutter", "React Native", "Kotlin", "Swift",
        "Firebase", "Dart", "Android Studio", "Xcode",
        "Mobile UI Design", "Push Notifications",
        "App Deployment"
    ],
    "android": [
        "Kotlin", "Java", "Android SDK", "Firebase",
        "REST APIs", "SQLite", "Material UI"
    ],
    "ios": [
        "Swift", "UIKit", "Core Data", "Xcode",
        "iOS SDK", "App Store Deployment"
    ],

    // 🎨 DESIGN
    "designer": [
        "Figma", "Adobe XD", "Photoshop", "Illustrator",
        "UI Design", "UX Research", "Wireframing",
        "Prototyping", "Design Systems", "Interaction Design"
    ],
    "ui": [
        "Figma", "Adobe XD", "UI Design",
        "Color Theory", "Typography", "Design Systems"
    ],
    "ux": [
        "User Research", "Wireframing", "Prototyping",
        "Usability Testing", "User Flows"
    ],

    // 📊 DATA / AI
    "data": [
        "Python", "R", "SQL", "Data Analysis",
        "Pandas", "NumPy", "Matplotlib",
        "Machine Learning", "Deep Learning",
        "TensorFlow", "Scikit-learn"
    ],
    "data scientist": [
        "Python", "Machine Learning", "Deep Learning",
        "NLP", "Data Visualization", "Pandas",
        "NumPy", "TensorFlow"
    ],
    "data analyst": [
        "Excel", "SQL", "Power BI", "Tableau",
        "Data Cleaning", "Visualization"
    ],
    "ai": [
        "Machine Learning", "Deep Learning",
        "NLP", "Computer Vision", "PyTorch", "TensorFlow"
    ],

    // 📢 MARKETING
    "marketing": [
        "SEO", "Content Writing", "Social Media Marketing",
        "Email Marketing", "Google Ads",
        "Google Analytics", "Branding",
        "Copywriting", "Communication"
    ],
    "digital marketing": [
        "SEO", "SEM", "Social Media", "PPC",
        "Email Campaigns", "Analytics"
    ],

    // 💼 BUSINESS / MANAGEMENT
    "product manager": [
        "Product Strategy", "Roadmapping",
        "Agile", "Scrum", "User Stories",
        "Market Research", "Stakeholder Management"
    ],
    "project manager": [
        "Agile", "Scrum", "JIRA",
        "Risk Management", "Planning",
        "Team Leadership"
    ],

    // 💰 FINANCE
    "finance": [
        "Accounting", "Financial Analysis",
        "Excel", "Budgeting", "Taxation",
        "Auditing"
    ],

    // ⚖️ LEGAL
    "legal": [
        "Contract Law", "Compliance",
        "Legal Research", "Documentation"
    ],

    // 🛠️ DEVOPS
    "devops": [
        "Docker", "Kubernetes", "CI/CD",
        "AWS", "Azure", "Linux",
        "Monitoring", "Infrastructure as Code"
    ],

    // 🔐 CYBERSECURITY
    "security": [
        "Ethical Hacking", "Network Security",
        "Penetration Testing", "Cryptography",
        "OWASP", "Firewalls"
    ],

    // 🧪 QA / TESTING
    "testing": [
        "Manual Testing", "Automation Testing",
        "Selenium", "JUnit", "Test Cases",
        "Bug Tracking"
    ],

    // 🧑‍💻 GENERAL / SUPPORT
    "software engineer": [
        "Data Structures", "Algorithms",
        "OOP", "System Design",
        "Git", "Problem Solving"
    ]
};
function handleSkillInput() {
    const inputEl = document.getElementById("skill-input");
    if (!inputEl) return;

    const input = inputEl.value.toLowerCase().trim();
    const suggestionBox = document.getElementById("skill-suggestions");

    if (!suggestionBox) return;

    suggestionBox.innerHTML = "";

    if (!input) return;

    for (let role in roleSkillsMap) {
        if (role.includes(input) || input.includes(role)) {

            roleSkillsMap[role].forEach(skill => {

                const chip = document.createElement("div");
                chip.className = "suggestion-chip";
                chip.textContent = skill;

                chip.onclick = () => addSkillFromSuggestion(skill);

                suggestionBox.appendChild(chip);
            });

            break; // stop after first match (important)
        }
    }
}


function addSkillFromSuggestion(skill) {
    const wrapper = document.getElementById("skills-wrapper");
    if (!wrapper) return;

    // prevent duplicate skills
    const existing = [...wrapper.querySelectorAll(".tag-chip")]
        .map(el => el.textContent.toLowerCase());

    if (existing.includes(skill.toLowerCase())) return;

    const chip = document.createElement("div");
    chip.className = "tag-chip";
    chip.innerHTML = `${skill} <button onclick="removeTag(event, this)">×</button>`;

    wrapper.insertBefore(chip, document.getElementById("skill-input"));
}


function addTag(e) {
    if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();

        const value = e.target.value.trim();
        if (!value) return;

        addSkillFromSuggestion(value);

        e.target.value = "";
        document.getElementById("skill-suggestions").innerHTML = "";
    }
}
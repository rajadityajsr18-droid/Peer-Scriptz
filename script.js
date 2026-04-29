document.addEventListener('DOMContentLoaded', () => {
    // Reveal Animations
    const revealElements = document.querySelectorAll('.reveal');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const revealPoint = 50;

        revealElements.forEach(el => {
            const revealTop = el.getBoundingClientRect().top;
            if (revealTop < windowHeight - revealPoint) {
                el.classList.add('active');
            }
        });
    };

    // Trigger initially
    setTimeout(revealOnScroll, 100);
    window.addEventListener('scroll', revealOnScroll);

    // Navbar Scroll Effect (For Landing Page)
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.style.background = 'rgba(3, 7, 18, 0.85)';
                navbar.style.backdropFilter = 'blur(15px)';
                navbar.style.padding = '15px 5%';
                navbar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.05)';
            } else {
                navbar.style.background = 'transparent';
                navbar.style.backdropFilter = 'none';
                navbar.style.padding = '25px 5%';
                navbar.style.borderBottom = 'none';
            }
        });
    }

    // --- INTERACTIVE NEURAL BACKGROUND ---
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const particleCount = 80;
        const connectionDistance = 150;
        let mouse = { x: null, y: null };

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.x;
            mouse.y = e.y;
        });

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 1.5 + 0.5;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

                // Mouse interaction
                if (mouse.x) {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        this.x -= dx * 0.02;
                        this.y -= dy * 0.02;
                    }
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(0, 210, 255, 0.5)';
                ctx.fill();
            }
        }

        const init = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle());
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    let dx = particles[i].x - particles[j].x;
                    let dy = particles[i].y - particles[j].y;
                    let dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < connectionDistance) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(0, 210, 255, ${0.4 - dist / (connectionDistance * 2.5)})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        };

        window.addEventListener('resize', init);
        init();
        animate();
    }

    // --- CURSOR GLOW ---
    const cursorGlow = document.getElementById('cursor-glow');
    if (cursorGlow) {
        window.addEventListener('mousemove', (e) => {
            cursorGlow.style.opacity = '1';
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
        });
    }

    // --- LOADER & INTRO ANIMATION ---
    const loader = document.getElementById('loader');
    const loaderBar = document.getElementById('loader-bar');

    const hideLoader = () => {
        if (!loader) return;
        if (loaderBar) loaderBar.style.width = '100%';

        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                playIntro();
            }, 800);
        }, 500);
    };

    if (loader) {
        // Safe check: if page is already loaded or after 3s failsafe
        if (document.readyState === 'complete') {
            hideLoader();
        } else {
            window.addEventListener('load', hideLoader);
            setTimeout(hideLoader, 3000); // Failsafe
        }
    }

    function playIntro() {
        const badge = document.querySelector('.intro-badge');
        const title = document.querySelector('.intro-title');
        const text = document.querySelector('.intro-text');
        const btns = document.querySelector('.intro-btns');

        const elements = [badge, title, text, btns];
        elements.forEach((el, index) => {
            if (el) {
                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                    el.style.transition = 'all 1s cubic-bezier(0.16, 1, 0.3, 1)';
                }, index * 200);
            }
        });
    }

    // --- SCROLL PROGRESS ---
    const scrollProgress = document.getElementById('scroll-progress');
    if (scrollProgress) {
        window.addEventListener('scroll', () => {
            const totalHeight = document.body.scrollHeight - window.innerHeight;
            const progress = (window.pageYOffset / totalHeight) * 100;
            scrollProgress.style.width = progress + '%';
        });
    }

    // Trigger initial reveal
    revealOnScroll();

    // Dashboard Logic: Create Draft & Essays List
    const createDraftBtn = document.getElementById('createDraftBtn');
    const essaysList = document.getElementById('essaysList');
    const statActiveCount = document.getElementById('statActiveCount');

    const loadEssays = async () => {
        try {
            const response = await fetch('/api/essays');
            const essays = await response.json();

            if (essaysList) {
                essaysList.innerHTML = '';
            }

            const recentBody = document.getElementById('recentActivityBody');
            if (recentBody) recentBody.innerHTML = '';

            essays.forEach((essay, index) => {
                const globalIndex = index; // With DB, we use the actual DB order
                
                // Sidebar List
                if (essaysList) {
                    const item = document.createElement('div');
                    item.className = 'sidebar-item';
                    item.innerHTML = `<strong>${essay.title}</strong><br><span style="font-size: 0.75rem; color: #94a3b8;">by ${essay.author}</span>`;
                    item.onclick = () => {
                        window.location.href = `essay.html?id=${essay._id}`;
                    };
                    essaysList.appendChild(item);
                }

                // Dashboard Table
                if (recentBody) {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td style="font-weight: 600; color: #0f172a;">${essay.title}</td>
                        <td style="color: #64748b;">${essay.isAI ? 'Intelligence Report' : 'Academic Essay'}</td>
                        <td><span style="padding: 6px 12px; border-radius: 6px; background: rgba(16, 185, 129, 0.1); color: var(--db-success); font-size: 0.75rem; font-weight: 700; text-transform: uppercase;">Synced</span></td>
                        <td><a href="essay.html?id=${essay._id}" style="color: var(--db-primary); text-decoration: none; font-weight: 600; font-size: 0.9rem;">View Archive</a></td>
                    `;
                    recentBody.appendChild(row);
                }
            });

            if (statActiveCount) {
                statActiveCount.innerText = essays.length;
            }
        } catch (err) {
            console.error('Failed to fetch essays:', err);
        }
    };

    if (createDraftBtn) {
        createDraftBtn.addEventListener('click', () => {
            const title = document.getElementById('essayTitle').value;
            const author = document.getElementById('authorName').value;
            const content = document.getElementById('essayContent').value;

            if (!title || !author) {
                alert('Please provide at least a title and author name.');
                return;
            }

            const essays = JSON.parse(localStorage.getItem('essays') || '[]');
            essays.push({ title, author, content, date: new Date().toLocaleDateString() });
            localStorage.setItem('essays', JSON.stringify(essays));

            // Clear inputs
            document.getElementById('essayTitle').value = '';
            document.getElementById('authorName').value = '';
            document.getElementById('essayContent').value = '';

            loadEssays();
            alert('Draft created successfully!');
        });
    }

    // --- UNIVERSAL DOCUMENT UPLOAD LOGIC ---
    const docUploadInput = document.getElementById('docUpload');
    const aiModal = document.getElementById('aiModal');
    const aiOptions = document.getElementById('aiOptions');
    const aiLoader = document.getElementById('aiLoader');
    const modalClose = document.getElementById('modalClose');

    let pendingContent = "";
    let pendingFileName = "";
    let pendingExt = "";

    if (modalClose) {
        modalClose.onclick = () => aiModal.style.display = 'none';
    }

    if (docUploadInput) {
        docUploadInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            pendingFileName = file.name.replace(/\.[^/.]+$/, "");
            pendingExt = file.name.split('.').pop().toLowerCase();

            const prepareAI = (content) => {
                pendingContent = content;
                document.getElementById('targetFileName').innerText = file.name;
                aiModal.style.display = 'flex';
                aiOptions.style.display = 'block';
                aiLoader.style.display = 'none';
            };

            try {
                if (pendingExt === 'pdf') {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        try {
                            const typedarray = new Uint8Array(event.target.result);
                            const pdf = await pdfjsLib.getDocument(typedarray).promise;
                            let text = "";
                            for (let i = 1; i <= pdf.numPages; i++) {
                                const page = await pdf.getPage(i);
                                const content = await page.getTextContent();
                                text += content.items.map(item => item.str).join(" ") + "\n";
                            }
                            prepareAI(text);
                        } catch (err) {
                            alert("PDF processing failed.");
                        }
                    };
                    reader.readAsArrayBuffer(file);
                }
                else if (pendingExt === 'docx') {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        const arrayBuffer = event.target.result;
                        const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
                        prepareAI(result.value);
                    };
                    reader.readAsArrayBuffer(file);
                }
                else if (['png', 'jpg', 'jpeg', 'webp'].includes(pendingExt)) {
                    alert("Initializing OCR Engine...");
                    const result = await Tesseract.recognize(file, 'eng');
                    prepareAI(result.data.text);
                }
                else {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        prepareAI(event.target.result);
                    };
                    reader.readAsText(file);
                }
            } catch (err) {
                console.error("Extraction error:", err);
                alert("Error extracting text from this file.");
            }
        });
    }

    // Global function for AI buttons
    window.processAI = (type) => {
        aiOptions.style.display = 'none';
        aiLoader.style.display = 'block';

        setTimeout(() => {
            let prefix = "";
            let titleSuffix = "";

            if (type === 'summary') {
                prefix = "### MANUSCRIPT SUMMARY\nGenerated by PeerScript AI\n\nOVERVIEW: This document provides a high-level synthesis of the uploaded material, focusing on the core thesis and primary conclusions.\n\n";
                titleSuffix = " (Summary)";
            } else if (type === 'essay') {
                prefix = "### ACADEMIC ESSAY\nSynthesized from Source Material\n\nABSTRACT: The following prose expands upon the source document's core concepts, structured for formal academic discourse.\n\n";
                titleSuffix = " (Essay)";
            } else if (type === 'review') {
                prefix = "### CRITICAL REVIEW\nAI Peer Feedback Report\n\nSTRENGTHS: Detailed analysis of the source material's validity and argumentation structure.\n\n";
                titleSuffix = " (Review)";
            }

            const essays = JSON.parse(localStorage.getItem('essays') || '[]');
            const newEssay = {
                title: pendingFileName + titleSuffix,
                author: "AI Synthesizer",
                content: prefix + pendingContent,
                date: new Date().toLocaleDateString()
            };

            essays.push(newEssay);
            localStorage.setItem('essays', JSON.stringify(essays));

            aiModal.style.display = 'none';
            if (typeof loadEssays === 'function') loadEssays();
            alert(`AI ${type.charAt(0).toUpperCase() + type.slice(1)} generated successfully!`);
        }, 2000);
    };

    loadEssays();
});

// Initialize Sample Data immediately to prevent race conditions
const initSampleData = () => {
    const existingEssays = JSON.parse(localStorage.getItem('essays') || '[]');
    const forceReset = !localStorage.getItem('data_version_v8') || existingEssays.length < 5;

    if (forceReset) {
        const samples = [
            {
                title: "AI in Modern Science: A Multi-Disciplinary Retrospective",
                author: "Dr. Alan Turing",
                content: "The genesis of artificial intelligence (AI) within the framework of modern scientific methodology marks a pivotal shift from empirical observation to computational prediction. Historically, scientific discovery relied on the meticulous documentation of natural phenomena, followed by the derivation of mathematical laws. However, the advent of deep learning architectures, particularly convolutional and recurrent neural networks, has introduced a 'third pillar' of science: data-driven inference. This paper explores how AI has not only accelerated scientific output but has fundamentally altered the ontological basis of what constitutes 'discovery'.\n\nIn the realm of structural biology, the protein folding problem remained one of the most significant challenges for over half a century. The intricate dance of amino acids, determined by thermodynamic stability and kinetic pathways, was thought to be too complex for digital simulation. Yet, with the introduction of AlphaFold, a transformer-derived model, the scientific community witnessed a paradigm shift. By predicting the 3D structures of nearly all known proteins with atomic accuracy, AI bypassed decades of costly X-ray crystallography and NMR spectroscopy. This achievement demonstrates that AI is more than a mere automation tool; it is a collaborative agent capable of identifying high-dimensional patterns that elude human intuition. Furthermore, the implications for drug discovery are profound, as researchers can now identify potential binding sites for novel therapeutics in silico, significantly reducing the time-to-market for life-saving medications.\n\nSimultaneously, the environmental sciences have integrated AI to model atmospheric dynamics with unprecedented granularity. Climate change, a multi-scalar phenomenon with non-linear feedback loops, requires the processing of petabytes of satellite data. Machine learning algorithms are now capable of predicting extreme weather events, such as cyclonic formation and localized flooding, with a lead time that was previously impossible. By synthesizing variables across the biosphere, lithosphere, and atmosphere, AI provides a holistic view of planetary health. However, this reliance on large-scale computation introduces a new ethical dilemma: the carbon footprint of training massive models. As scientists, we must balance the predictive power of AI with the physical realities of energy consumption, moving toward 'Green AI' initiatives that prioritize algorithmic efficiency over sheer parameters.\n\nDespite these advancements, the 'black box' problem remains a significant barrier to universal adoption. In the hard sciences, such as theoretical physics, the 'why' is as important as the 'what'. If a neural network correctly predicts the decay rate of a subatomic particle but cannot provide a derivation based on existing quantum field theory, is it science? The field of Explainable AI (XAI) seeks to bridge this gap by creating models that offer transparent decision-making pathways. The integration of symbolic logic with neural networks—neuro-symbolic AI—promises to restore the interpretability that traditional scientific inquiry demands. We are moving toward a future where human hypothesis generation is augmented by machine verification, creating a symbiotic relationship that will define 'Science 2.0'.\n\nIn conclusion, the integration of AI into the scientific corpus is not merely a technological upgrade but a philosophical transition. It challenges our definitions of creativity, authorship, and the scientific method itself. As we stand on the precipice of an era defined by automated discovery, we must ensure that the human element—ethics, curiosity, and skepticism—remains at the heart of the enterprise. The convergence of AI with other emerging technologies, such as quantum computing and nanotechnology, suggests that the next century of science will be defined not by the limitations of our minds, but by the expansiveness of our algorithms.",
                date: "2024-01-10"
            },
            {
                title: "Quantum Ethics & Global Cybersecurity",
                author: "Sarah Chen",
                content: "The looming shadow of the 'Quantum Apocalypse' has cast a long-overdue light on the intersection of advanced physics and global security ethics. Quantum computing, once a theoretical curiosity confined to the laboratories of academic institutions, has rapidly transitioned into a strategic imperative for global superpowers. As we approach the threshold of 'Quantum Supremacy'—the point at which a quantum device can perform a task that no classical supercomputer can complete in a reasonable timeframe—the foundational structures of digital trust are being called into question. This paper analyzes the socio-ethical ramifications of this transition, focusing on the vulnerability of current encryption standards and the necessity of a global post-quantum cryptographic (PQC) framework.\n\nAt the heart of the cybersecurity crisis is the vulnerability of the RSA and ECC algorithms, which underpin almost all secure communications on the internet today. These systems rely on the computational hardness of integer factorization and discrete logarithms. For classical computers, solving these problems takes an exponential amount of time. However, Shor's algorithm, a quantum algorithm discovered in 1994, can solve these problems in polynomial time. Once a sufficiently large, error-corrected quantum computer is built, it will be capable of decrypting state secrets, financial records, and medical data that was previously thought to be secure for centuries. This 'harvest now, decrypt later' strategy, allegedly employed by various state actors, means that today's encrypted data is already at risk. The ethical responsibility of governments and corporations to protect this data extends beyond the current technological horizon.\n\nFurthermore, the 'Quantum Divide' threatens to exacerbate global inequality. The immense cost of developing quantum hardware and the scarcity of specialized talent mean that only a handful of nations and multinational corporations currently lead the race. If a small group of actors gains the ability to compromise the digital sovereignty of others, the current international order could face systemic instability. We must advocate for the democratization of quantum-resistant technologies. The Open Quantum Safe (OQS) project is a prime example of the collaborative effort required to ensure that all nations, regardless of their economic standing, have access to PQC. Cybersecurity should be viewed as a global public good, rather than a zero-sum game of technological dominance.\n\nBeyond the risks of decryption, quantum computing offers revolutionary potential for positive ethical outcomes. In the field of materials science, the ability to simulate molecular interactions at the quantum level could lead to the development of highly efficient catalysts for carbon capture and room-temperature superconductors. These breakthroughs are essential for meeting the targets of the Paris Agreement and ensuring a sustainable future for humanity. However, the same simulation capabilities could be used to design novel chemical weapons or more lethal pathogens. This duality of use necessitates the establishment of a 'Quantum Non-Proliferation Treaty'. We must develop international norms that govern the use of quantum simulations, ensuring they are directed toward the preservation of life rather than its destruction.\n\nIn conclusion, the quantum era demands a new ethical framework that integrates the principles of transparency, equity, and resilience. The transition to a post-quantum world is not just a technical upgrade; it is a cultural shift that requires a re-evaluation of how we define privacy and security in an interconnected world. By fostering international cooperation and prioritizing ethical considerations alongside technological advancement, we can ensure that the quantum revolution serves as a catalyst for global progress rather than a tool for systemic oppression. The time to build the 'Quantum Shield' is now, before the first quantum 'sword' is unsheathed.",
                date: "2024-03-15"
            },
            {
                title: "Sustainable Urban Planning: Resilience in the Anthropocene",
                author: "Michael Okoro",
                content: "The Anthropocene, defined by the unprecedented impact of human activity on the Earth's ecosystems, necessitates a radical reimagining of urban environments. As more than half of the global population now resides in cities, the urban landscape has become the primary battleground for the survival of biodiversity and the mitigation of climate change. Sustainable urban planning is no longer a luxury reserved for the affluent West; it is a survival strategy for a rapidly urbanizing planet. This paper argues that resilience must be the foundational principle of 21st-century urbanism, integrating modular infrastructure, decentralized resource management, and social equity into a cohesive whole.\n\nCentral to this new urban paradigm is the concept of the 'Circular City'. Traditionally, cities have operated on a linear model: extract, consume, and discard. This has led to the depletion of natural resources and the accumulation of waste on a catastrophic scale. A circular city, by contrast, mimics natural ecosystems where waste is non-existent. Through the implementation of localized composting, gray-water recycling, and modular construction techniques, cities can drastically reduce their environmental footprint. Modular buildings, designed for disassembly and reuse, allow for urban spaces to evolve with the changing needs of the population without the carbon-intensive process of demolition and reconstruction. This flexibility is crucial in an era defined by rapid technological change and demographic shifts.\n\nFurthermore, the '15-Minute City' model offers a path toward reducing urban carbon emissions while simultaneously enhancing social cohesion. By ensuring that all essential services—education, healthcare, groceries, and work—are within a short walk or bike ride, we can eliminate the reliance on fossil-fuel-powered transit. This requires a shift from zonified urban planning to mixed-use development, where commercial and residential spaces are integrated. Beyond the environmental benefits, the 15-minute city fosters 'Social Capital'—the networks of trust and cooperation that are essential for community resilience. In the event of a disaster, cities with strong social bonds are far more capable of effective self-organization and recovery. Tactical urbanism, such as the conversion of parking spaces into community gardens or pedestrian plazas, serves as a low-cost method for testing these transitions in real-time.\n\nHowever, the challenges of the global South require a different approach. In cities like Lagos, Dhaka, and Mumbai, rapid urbanization is often synonymous with the growth of informal settlements. Sustainable planning in these contexts must prioritize 'Inclusive Resiliency'. This involves regularizing tenure for residents, providing access to clean energy through micro-grids, and integrating informal waste collectors into the formal economy. Rather than displacing these communities, we must empower them with the tools and infrastructure to build a sustainable future from the bottom up. The integration of 'Nature-Based Solutions' (NBS)—such as mangrove restoration for coastal defense or urban forests for heat-island mitigation—is particularly effective in these regions, providing both ecological and economic benefits.\n\nIn conclusion, the path toward sustainable urbanism in the Anthropocene is a complex, multi-scalar endeavor. It requires the convergence of advanced technology, traditional knowledge, and bold legislative action. As we build the cities of the future, we must ensure they are not merely 'less bad' for the environment, but actively regenerative. By prioritizing resilience and equity, we can create urban ecosystems that thrive in harmony with the natural world, ensuring that the cities of the 21st century are places of hope rather than despair. The urban revolution is already underway; our task is to ensure it is sustainable, inclusive, and resilient.",
                date: "2024-04-02"
            },
            {
                title: "Neoclassical Economics: A Post-Pandemic Critique",
                author: "Elena Rodriguez",
                content: "The COVID-19 pandemic served as a global stress test for the neoclassical economic model, revealing systemic vulnerabilities that were previously obscured by the rhetoric of market efficiency and rational actor theory. For decades, the neoclassical paradigm has prioritized growth above all else, assuming that the 'invisible hand' of the market would automatically solve issues of distribution and environmental sustainability. This paper argues that the post-pandemic era requires a fundamental shift in economic thought, moving toward a 'Regenerative Economy' that prioritizes human well-being and planetary health over the accumulation of capital.\n\nOne of the most significant failures of the neoclassical model is its inability to account for externalities—the hidden costs of production and consumption that are not reflected in market prices. Environmental degradation, carbon emissions, and the loss of biodiversity are 'externalities' in name only; in reality, they are the foundational costs of our current economic system. To address this, we must transition to 'Full-Cost Accounting', where the price of a product reflects its total ecological impact. This could involve the implementation of a global carbon tax, a plastic levy, and the elimination of subsidies for fossil fuels. By internalizing these costs, we can leverage market mechanisms to drive the transition toward a circular, low-carbon economy. However, this transition must be accompanied by 'Just Transition' policies that ensure workers in dying industries are not left behind.\n\nFurthermore, the pandemic highlighted the critical importance of the 'Care Economy'—the unpaid and underpaid work of domestic care, community support, and public health. In the neoclassical framework, these activities are often invisible because they do not contribute directly to GDP. Yet, without the care economy, the formal economy would cease to function. We must redefine our metrics of success. The 'Doughnut Economics' framework, proposed by Kate Raworth, provides a compelling alternative. It suggests that the goal of economic policy should be to ensure that every human has access to the essentials of life—food, housing, healthcare—without overshooting the Earth's ecological boundaries. Prosperity should be measured by the health and happiness of the population, rather than the growth rate of the stock market.\n\nInequality, a feature rather than a bug of the neoliberal era, has reached levels that threaten the very stability of democratic institutions. The concentration of wealth in the hands of a global elite has allowed for the capture of political power, leading to policies that further entrench the status quo. To combat this, we must explore 'Wealth Caps' and 'Universal Basic Services'. Universal Basic Services (UBS)—providing free access to high-quality public transport, digital connectivity, and education—is a more effective way to ensure a baseline of dignity for all citizens than simple cash transfers. By de-commodifying the essentials of life, we can reduce the power of capital and foster a more equitable society. This requires a strong, proactive state that is capable of directing investment toward public goods and regulating markets for the common good.\n\nIn conclusion, the neoclassical model is a 20th-century tool that is ill-suited for the challenges of the 21st century. The post-pandemic world demands an economic system that is regenerative by design and distributive by default. By integrating ecological limits and social needs into our economic calculations, we can build a future that is not only more stable but more meaningful. The transition will be difficult, as it requires challenging the vested interests that benefit from the current system, but it is a transition that we can no longer afford to delay. The 'Invisible Hand' must be guided by a 'Visible Heart'.",
                date: "2024-04-20"
            },
            {
                title: "Neural Plasticity: The Neurobiology of Lifelong Learning",
                author: "Dr. Leo Carter",
                content: "For over a century, the prevailing dogma in neurobiology was that the adult brain was a static, 'hard-wired' organ, incapable of generating new neurons or significant structural reorganization. This 'Fixed Brain' hypothesis led to a pessimistic outlook for the treatment of neurodegenerative diseases and stroke recovery. However, the discovery of neural plasticity—the brain's ability to reorganize itself by forming new neural connections throughout life—has revolutionized our understanding of the human mind. This paper explores the molecular mechanisms of plasticity and the profound implications for education, rehabilitation, and aging in the 21st century.\n\nAt the cellular level, plasticity is primarily driven by 'Long-Term Potentiation' (LTP) and 'Long-Term Depression' (LTD). LTP is the process by which synaptic connections between neurons are strengthened through repeated stimulation, a phenomenon often summarized as 'neurons that fire together, wire together'. Conversely, LTD is the weakening of synapses that are not regularly activated. This dynamic process of 'synaptic pruning' allows the brain to optimize its resources, focusing on the pathways that are most useful for the individual's environment. The discovery of adult neurogenesis—the birth of new neurons in the hippocampus—further challenges the static view of the brain. The hippocampus, a region critical for memory consolidation and spatial navigation, continues to produce new cells well into late adulthood, provided it is given the right stimulus.\n\nThe environment plays a critical role in modulating this plasticity. 'Environmental Enrichment'—exposure to complex social interactions, physical activity, and novel cognitive tasks—has been shown to increase dendritic branching and the expression of 'Brain-Derived Neurotrophic Factor' (BDNF), a protein that acts as 'fertilizer' for the brain. This suggests that the decline in cognitive function often associated with aging is not an inevitable biological fate, but can be mitigated through lifelong learning and an active lifestyle. In the context of rehabilitation, plasticity is the foundation of modern stroke therapy. By repetitively practicing tasks, patients can 'train' healthy areas of the brain to take over the functions that were lost in the damaged region. This 'Constraint-Induced Movement Therapy' (CIMT) is a testament to the brain's remarkable capacity for self-repair.\n\nFurthermore, the implications for education are transformative. If the brain is a dynamic, evolving organ, then the traditional 'banking' model of education—where students are passive recipients of information—is fundamentally flawed. Instead, we must move toward 'Neuro-Optimized' education that prioritizes active engagement, spaced repetition, and emotional connection. Sleep, often overlooked in the educational system, is a critical component of plasticity. It is during deep sleep that the brain performs its most intensive synaptic pruning and memory consolidation. Without adequate rest, the brain's ability to learn and adapt is severely compromised. By integrating the principles of neurobiology into our schools and workplaces, we can foster a culture of lifelong learning that sustains cognitive vitality across the entire lifespan.\n\nIn conclusion, the shift from a 'fixed' to a 'plastic' brain is one of the most significant discoveries in the history of science. It offers a message of hope and agency: we are not merely the products of our genetics or our early childhood experiences, but have the capacity to shape our own neural architecture through our actions and our environments. As we move into an era defined by increasing longevity and the rapid pace of technological change, our ability to adapt and learn will be our most valuable asset. By understanding and harnessing the power of neural plasticity, we can unlock the full potential of the human mind and ensure a future of cognitive resilience for all. The brain is not a computer to be programmed, but a garden to be cultivated.",
                date: "2024-05-05"
            }
        ];
        localStorage.setItem('essays', JSON.stringify(samples));

        const sampleComments = [
            {
                author: "Dr. R. Sharma",
                role: "FACULTY MENTOR",
                text: "Please mention the exact name of the incubation center to give proper university context.",
                essayIndex: 0
            },
            {
                author: "Prof. James Wilson",
                role: "PEER REVIEWER",
                text: "The transition to Shor's algorithm section needs more technical depth regarding qubit coherence times.",
                essayIndex: 1
            },
            {
                author: "Dr. Linda Gray",
                role: "RESEARCHER",
                text: "Excellent analysis of urban density. Have you considered the impact of micro-mobility on waste collection routes?",
                essayIndex: 2
            }
        ];
        localStorage.setItem('comments', JSON.stringify(sampleComments));
        localStorage.setItem('data_version_v8', 'true');
    }
};

initSampleData();

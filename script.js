// Mobile nav toggle + simple reveal on scroll + smooth scroll
(function(){
    // Nav toggle
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if(toggle && links){
        toggle.addEventListener('click', ()=>{
            links.classList.toggle('show');
        });
    }

    // Smooth links
    document.querySelectorAll('a[href^="#"]').forEach(a=>{
        a.addEventListener('click', function(e){
            const href = this.getAttribute('href');
            if(href.length>1){
                e.preventDefault();
                const target = document.querySelector(href);
                if(target) target.scrollIntoView({behavior:'smooth',block:'start'});
                // close nav on mobile
                if(links && links.classList.contains('show')) links.classList.remove('show');
            }
        });
    });

    // Reveal on scroll
    const items = document.querySelectorAll('.fade-in');
    const obs = new IntersectionObserver((entries)=>{
        entries.forEach(e=>{
            if(e.isIntersecting){
                e.target.classList.add('reveal');
                obs.unobserve(e.target);
            }
        });
    },{threshold:0.12});
    items.forEach(i=>obs.observe(i));
    
    // animate skill bars when visible
    const skillBars = document.querySelectorAll('.skill-bar');
    const skillObs = new IntersectionObserver((entries)=>{
        entries.forEach(en=>{
            if(en.isIntersecting){
                const el = en.target.querySelector('.skill-fill');
                const pct = parseInt(en.target.getAttribute('data-percent')||0,10);
                if(el){ el.style.width = pct + '%'; }
                skillObs.unobserve(en.target);
            }
        });
    },{threshold:0.25});
    skillBars.forEach(s=>skillObs.observe(s));

    // small parallax on hero decor
    const decor = document.querySelector('.decor-svg');
    const hero = document.querySelector('.hero');
    if(decor && hero){
        hero.addEventListener('mousemove', (e)=>{
            const r = hero.getBoundingClientRect();
            const x = (e.clientX - r.left)/r.width - 0.5;
            const y = (e.clientY - r.top)/r.height - 0.5;
            decor.style.transform = `translate(${x*6}px, ${y*6}px)`;
        });
        hero.addEventListener('mouseleave', ()=> decor.style.transform='translate(0,0)');
    }

    // Button ripple effect
    document.querySelectorAll('.btn').forEach(btn=>{
        btn.addEventListener('click', function(e){
            const rect = this.getBoundingClientRect();
            const circle = document.createElement('span');
            circle.classList.add('ripple');
            const size = Math.max(rect.width, rect.height);
            circle.style.width = circle.style.height = size + 'px';
            const x = e.clientX - rect.left - size/2;
            const y = e.clientY - rect.top - size/2;
            circle.style.left = x + 'px';
            circle.style.top = y + 'px';
            this.appendChild(circle);
            setTimeout(()=>{ try{ circle.remove(); }catch(e){} }, 700);
        });
    });

    /* Galaxy / falling stars background animation */
    (function(){
        const canvas = document.getElementById('bg-canvas');
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        let w=0,h=0,dpr=1,stars=[];

        function resize(){
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.width = Math.floor(window.innerWidth * dpr);
            h = canvas.height = Math.floor(window.innerHeight * dpr);
            canvas.style.width = window.innerWidth + 'px';
            canvas.style.height = window.innerHeight + 'px';
            ctx.setTransform(dpr,0,0,dpr,0,0);
            initStars();
        }

        function rand(min,max){ return Math.random()*(max-min)+min }

        function initStars(){
            stars = [];
            const count = Math.max(80, Math.floor((window.innerWidth*window.innerHeight)/6000));
            for(let i=0;i<count;i++){
                stars.push({
                    x: Math.random()*window.innerWidth,
                    y: Math.random()*window.innerHeight,
                    z: Math.random()*1,
                    size: rand(0.3,1.6),
                    vx: rand(-0.02,0.02),
                    vy: rand(0.02,0.6),
                    alpha: rand(0.2,0.9),
                    twinkle: Math.random()*1.5
                });
            }
        }

        let last=0;
        let planet = {cx:0, cy:0, radius:120, angle:0, spin:0.0035, color1:[46,52,86], color2:[180,120,220], ringColor:[220,220,240] , moon:{angle:0,dist:0,rad:8}};
        function frame(t){
            const dt = Math.min(40, t-last); last = t;
            ctx.clearRect(0,0,window.innerWidth, window.innerHeight);

            for(let s of stars){
                s.x += s.vx * (dt/16);
                s.y += s.vy * (dt/16);
                s.twinkle += 0.02 * (dt/16);
                const br = (0.6 + 0.4*Math.sin(s.twinkle)) * s.alpha;
                const r = s.size * (1 + s.z*1.5);
                ctx.beginPath();
                ctx.fillStyle = `rgba(255,255,255,${br})`;
                ctx.arc(s.x, s.y, r, 0, Math.PI*2);
                ctx.fill();

                if(s.y > window.innerHeight + 10 || s.x < -10 || s.x > window.innerWidth + 10){
                    s.x = Math.random()*window.innerWidth;
                    s.y = -10 - Math.random()*40;
                    s.vx = rand(-0.02,0.02);
                    s.vy = rand(0.02,0.6);
                    s.alpha = rand(0.2,0.9);
                }
            }

            if(Math.random() < 0.01){ shoot(); }
            drawPlanet(dt);

            requestAnimationFrame(frame);
        }

        function initPlanet(){
            planet.cx = Math.floor(window.innerWidth * 0.5);
            planet.cy = Math.floor(window.innerHeight * 0.45);
            planet.radius = Math.max(48, Math.min(window.innerWidth, window.innerHeight) * 0.08);
            planet.moon.dist = planet.radius * 2.6;
            planet.moon.rad = Math.max(6, planet.radius * 0.12);
        }

        function drawPlanet(dt){
            planet.angle += (planet.spin * (dt/16));
            planet.moon.angle += 0.008 * (dt/16);

            ctx.save();
            ctx.translate(planet.cx, planet.cy);

            const atm = ctx.createRadialGradient(0,0, planet.radius*0.6, 0,0, planet.radius*2.6);
            atm.addColorStop(0, `rgba(${planet.color2[0]},${planet.color2[1]},${planet.color2[2]},0.14)`);
            atm.addColorStop(0.6, `rgba(${planet.color1[0]},${planet.color1[1]},${planet.color1[2]},0.06)`);
            atm.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = atm; ctx.beginPath(); ctx.arc(0,0, planet.radius*2.6, 0, Math.PI*2); ctx.fill();

            const g = ctx.createRadialGradient(-planet.radius*0.3, -planet.radius*0.2, planet.radius*0.2, 0,0, planet.radius);
            g.addColorStop(0, `rgb(${planet.color2.join(',')})`);
            g.addColorStop(1, `rgb(${planet.color1.join(',')})`);
            ctx.beginPath(); ctx.fillStyle = g; ctx.arc(0,0, planet.radius, 0, Math.PI*2); ctx.fill();

            ctx.save();
            ctx.rotate(planet.angle * 0.8);
            ctx.globalAlpha = 0.12;
            for(let i=0;i<8;i++){
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255,255,255,${0.03 + i*0.01})`;
                ctx.lineWidth = 6 - (i*0.5);
                ctx.arc(0, (i-4)*6, planet.radius*0.98, 0.1, Math.PI*1.9);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            ctx.restore();

            ctx.save();
            ctx.rotate(planet.angle * -0.6);
            ctx.globalCompositeOperation = 'lighter';
            for(let i=0;i<3;i++){
                const a = planet.radius * (1.35 + i*0.28);
                const b = a * 0.35;
                ctx.beginPath();
                ctx.ellipse(0,0, a, b, Math.PI*0.25, 0, Math.PI*2);
                ctx.lineWidth = 6 - i*1.6;
                ctx.strokeStyle = `rgba(${planet.ringColor.join(',')},${0.16 - i*0.04})`;
                ctx.stroke();
            }
            ctx.globalCompositeOperation = 'source-over';
            ctx.restore();

            ctx.beginPath(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.arc(0,0, planet.radius*0.98, -0.2, 1.8); ctx.stroke();

            const ma = planet.moon.angle;
            const mx = Math.cos(ma) * planet.moon.dist;
            const my = Math.sin(ma) * planet.moon.dist * 0.55;
            ctx.beginPath(); ctx.fillStyle = 'rgba(220,220,220,0.95)'; ctx.arc(mx, my, planet.moon.rad, 0, Math.PI*2); ctx.fill();

            ctx.restore();
        }

        function shoot(){
            const sx = Math.random()*window.innerWidth*0.6 + window.innerWidth*0.2;
            const sy = Math.random()*window.innerHeight*0.35 + 10;
            const len = Math.random()*180 + 120;
            const ang = rand(0.2,0.6);
            const vx = -Math.cos(ang)*6; const vy = Math.sin(ang)*6;
            let life=0;
            function drawShoot(){
                life++;
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                const grad = ctx.createLinearGradient(sx,sy,sx+vx*life,sy+vy*life);
                grad.addColorStop(0,'rgba(255,255,255,0.95)');
                grad.addColorStop(1,'rgba(255,255,255,0)');
                ctx.strokeStyle = grad; ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(sx,sy);
                ctx.lineTo(sx+vx*life, sy+vy*life);
                ctx.stroke();
                ctx.restore();
                if(life < len/6) requestAnimationFrame(drawShoot);
            }
            requestAnimationFrame(drawShoot);
        }

        window.addEventListener('resize', resize);
        initPlanet();
        resize();
        requestAnimationFrame(frame);
    })();

    // Project Modal Handler
    (function(){
        const projectData = {
            1: {
                title: "E-Commerce UI/UX",
                category: "Web Design / 2025",
                description: "Desain antarmuka e-commerce yang modern dan responsif dengan fokus pada pengalaman pengguna yang intuitif. Menampilkan katalog produk, sistem keranjang belanja, dan checkout flow yang user-friendly.",
                tags: ["UI Design", "UX Research", "Figma", "Responsive"],
                image: "images.jpg",
                link: "#"
            },
            2: {
                title: "Brand Identity",
                category: "Graphic Design / 2026",
                description: "Pengembangan identitas merek lengkap meliputi logo, palet warna, tipografi, dan guidelines brand. Dirancang untuk menciptakan kesan profesional dan konsisten di semua touchpoint.",
                tags: ["Logo Design", "Brand Guidelines", "Color Theory", "Typography"],
                image: "brand.jpg",
                link: "#"
            },
            3: {
                title: "Mobile App",
                category: "App Design / 2027",
                description: "Aplikasi mobile yang intuitif dengan fitur-fitur canggih untuk meningkatkan produktivitas pengguna. Dioptimalkan untuk performa dan aksesibilitas di berbagai perangkat.",
                tags: ["Mobile Design", "Prototyping", "UX Testing", "iOS/Android"],
                image: "download.jpg",
                link: "#"
            }
        };

        const modal = document.getElementById('project-modal');
        const modalOverlay = document.querySelector('.modal-overlay');
        const closeBtn = document.querySelector('.modal-close');
        const workBtns = document.querySelectorAll('.work-btn');

        function openModal(projectId){
            const project = projectData[projectId];
            if(!project) return;

            document.getElementById('modal-title').textContent = project.title;
            document.getElementById('modal-category').textContent = project.category;
            document.getElementById('modal-description').textContent = project.description;
            document.getElementById('modal-image').src = project.image;
            document.getElementById('modal-link').href = project.link;

            const tagsContainer = document.getElementById('modal-tags');
            tagsContainer.innerHTML = project.tags.map(tag => `<span>${tag}</span>`).join('');

            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }

        function closeModal(){
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }

        workBtns.forEach(btn => {
            btn.addEventListener('click', function(e){
                e.preventDefault();
                const projectId = this.closest('.work-card').dataset.projectId;
                openModal(projectId);
            });
        });

        closeBtn.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', closeModal);

        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if(e.key === 'Escape' && modal.classList.contains('active')){
                closeModal();
            }
        });
    })();

    // Profile Image Click Animation
    (function(){
        const profileImg = document.querySelector('.profile-img-interactive');
        if(!profileImg) return;

        profileImg.addEventListener('click', function(){
            // Remove class if it exists
            this.classList.remove('clicked');
            
            // Trigger reflow to reset animation
            void this.offsetWidth;
            
            // Add animation class
            this.classList.add('clicked');
            
            // Remove class after animation completes
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 600);
        });
    })();
})();

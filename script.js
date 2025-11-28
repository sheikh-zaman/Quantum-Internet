// Quantum Network Visualization
const canvas = document.getElementById('quantumNetwork');
const ctx = canvas.getContext('2d');

let nodes = [];
let connections = [];
let particles = [];
let animationId;

// Set canvas size
function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    initNetwork();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Node class
class Node {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = 8;
        this.pulse = Math.random() * Math.PI * 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x < this.radius || this.x > canvas.width - this.radius) {
            this.vx *= -1;
        }
        if (this.y < this.radius || this.y > canvas.height - this.radius) {
            this.vy *= -1;
        }

        // Keep in bounds
        this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));

        this.pulse += 0.05;
    }

    draw() {
        const pulseSize = this.radius + Math.sin(this.pulse) * 2;
        
        // Outer glow
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, pulseSize * 2);
        gradient.addColorStop(0, 'rgba(0, 180, 216, 0.8)');
        gradient.addColorStop(0.5, 'rgba(123, 44, 191, 0.4)');
        gradient.addColorStop(1, 'rgba(0, 180, 216, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, pulseSize * 2, 0, Math.PI * 2);
        ctx.fill();

        // Node core
        ctx.fillStyle = '#00B4D8';
        ctx.beginPath();
        ctx.arc(this.x, this.y, pulseSize, 0, Math.PI * 2);
        ctx.fill();

        // Inner highlight
        ctx.fillStyle = '#7B2CBF';
        ctx.beginPath();
        ctx.arc(this.x - 2, this.y - 2, pulseSize * 0.3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Connection class
class Connection {
    constructor(node1, node2) {
        this.node1 = node1;
        this.node2 = node2;
        this.active = false;
        this.pulse = Math.random() * Math.PI * 2;
    }

    update() {
        const dx = this.node2.x - this.node1.x;
        const dy = this.node2.y - this.node1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Activate if nodes are close
        this.active = distance < 150;
        this.pulse += 0.03;
    }

    draw() {
        if (!this.active) return;

        const dx = this.node2.x - this.node1.x;
        const dy = this.node2.y - this.node1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Draw connection line
        const opacity = Math.sin(this.pulse) * 0.3 + 0.4;
        ctx.strokeStyle = `rgba(0, 180, 216, ${opacity})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.node1.x, this.node1.y);
        ctx.lineTo(this.node2.x, this.node2.y);
        ctx.stroke();

        // Draw quantum entanglement effect
        const midX = (this.node1.x + this.node2.x) / 2;
        const midY = (this.node1.y + this.node2.y) / 2;
        
        const gradient = ctx.createRadialGradient(midX, midY, 0, midX, midY, distance / 2);
        gradient.addColorStop(0, `rgba(123, 44, 191, ${opacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(123, 44, 191, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(midX, midY, distance / 2, 10, Math.atan2(dy, dx), 0, Math.PI * 2);
        ctx.fill();

        // Create particles along connection
        if (Math.random() < 0.1) {
            const t = Math.random();
            particles.push(new Particle(
                this.node1.x + dx * t,
                this.node1.y + dy * t,
                dx / distance * 2,
                dy / distance * 2
            ));
        }
    }
}

// Particle class for quantum effects
class Particle {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = 1.0;
        this.decay = 0.02;
        this.size = Math.random() * 3 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }

    draw() {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = '#00CC66';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    isDead() {
        return this.life <= 0;
    }
}

// Initialize network
function initNetwork() {
    nodes = [];
    connections = [];
    particles = [];

    const nodeCount = Math.floor((canvas.width * canvas.height) / 15000);
    
    for (let i = 0; i < nodeCount; i++) {
        nodes.push(new Node(
            Math.random() * canvas.width,
            Math.random() * canvas.height
        ));
    }

    // Create connections between nearby nodes
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[j].x - nodes[i].x;
            const dy = nodes[j].y - nodes[i].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 200) {
                connections.push(new Connection(nodes[i], nodes[j]));
            }
        }
    }
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update and draw nodes
    nodes.forEach(node => {
        node.update();
        node.draw();
    });

    // Update and draw connections
    connections.forEach(conn => {
        conn.update();
        conn.draw();
    });

    // Update and draw particles
    particles = particles.filter(particle => {
        particle.update();
        particle.draw();
        return !particle.isDead();
    });

    animationId = requestAnimationFrame(animate);
}

// Start animation
animate();

// Security Demo
function startSecurityDemo() {
    const demoContent = document.getElementById('securityDemo');
    demoContent.innerHTML = '<div class="demo-animation"></div>';
    
    const demoAnimation = demoContent.querySelector('.demo-animation');
    demoAnimation.innerHTML = `
        <div class="demo-step">
            <div class="demo-node source-node">
                <div class="node-label">Alice</div>
                <div class="quantum-state">|0⟩</div>
            </div>
            <div class="demo-connection">
                <div class="quantum-particle"></div>
            </div>
            <div class="demo-node target-node">
                <div class="node-label">Bob</div>
                <div class="quantum-state">|0⟩</div>
            </div>
        </div>
        <div class="demo-status">
            <p class="status-text">Initializing quantum key distribution...</p>
        </div>
    `;

    // Add styles for demo
    const style = document.createElement('style');
    style.textContent = `
        .demo-step {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 40px;
            margin-bottom: 30px;
        }
        .demo-node {
            width: 120px;
            height: 120px;
            border: 2px solid #00B4D8;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: rgba(0, 180, 216, 0.1);
            position: relative;
            animation: pulse-glow 2s ease-in-out infinite;
        }
        @keyframes pulse-glow {
            0%, 100% { box-shadow: 0 0 20px rgba(0, 180, 216, 0.5); }
            50% { box-shadow: 0 0 40px rgba(0, 180, 216, 0.8); }
        }
        .node-label {
            color: #00B4D8;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .quantum-state {
            color: #7B2CBF;
            font-family: monospace;
            font-size: 18px;
        }
        .demo-connection {
            width: 200px;
            height: 4px;
            background: linear-gradient(90deg, transparent, #00B4D8, transparent);
            position: relative;
            overflow: hidden;
        }
        .quantum-particle {
            width: 10px;
            height: 10px;
            background: #00CC66;
            border-radius: 50%;
            position: absolute;
            top: -3px;
            animation: travel 2s linear infinite;
            box-shadow: 0 0 10px #00CC66;
        }
        @keyframes travel {
            0% { left: 0; }
            100% { left: 100%; }
        }
        .demo-status {
            text-align: center;
        }
        .status-text {
            color: #00CC66;
            font-weight: 600;
            animation: blink 1.5s ease-in-out infinite;
        }
        @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
    `;
    document.head.appendChild(style);

    // Simulate quantum key exchange
    setTimeout(() => {
        demoAnimation.querySelector('.status-text').textContent = 'Quantum states entangled...';
        demoAnimation.querySelectorAll('.quantum-state').forEach(state => {
            state.textContent = '|Ψ⟩';
            state.style.color = '#00CC66';
        });
    }, 2000);

    setTimeout(() => {
        demoAnimation.querySelector('.status-text').textContent = '✓ Secure key established!';
        demoAnimation.querySelector('.status-text').style.color = '#00CC66';
        demoAnimation.querySelectorAll('.demo-node').forEach(node => {
            node.style.borderColor = '#00CC66';
            node.style.boxShadow = '0 0 30px rgba(0, 204, 102, 0.8)';
        });
    }, 4000);
}


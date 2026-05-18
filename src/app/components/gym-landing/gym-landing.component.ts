import { Component, OnInit, AfterViewInit, ElementRef, OnDestroy, ViewChild, QueryList, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

interface PassFormat {
  title: string;
  sub: string;
  perks: string[];
  color: string;
}
interface CultCenter {
  id: number;
  name: string;
  city: string;
  locality: string;
  address: string;
  timings: string;
  phone: string;
  features: string[];
  lat: number;
  lng: number;
}

interface StoreItem {
  id: number;
  title: string;
  category: 'apparel' | 'gear' | 'nutrition';
  price: number;
  img: string;
  badge?: string;
}

interface CartItem {
  product: StoreItem;
  quantity: number;
  selectedSize?: string;
}

interface GymService {
  icon: string;
  name: string;
  description: string;
  tags: string[];
}

interface EliteTrainer {
  id: number;
  name: string;
  role: string;
  bio: string;
  imgUrl: string;
}

@Component({
  selector: 'app-gym-landing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gym-landing.component.html',
  styleUrls: ['./gym-landing.component.scss']
})
export class GymLandingComponent implements OnInit, AfterViewInit, OnDestroy {
  public searchQuery: string = '';
public selectedCityFilter: string = 'All';
public citiesList: string[] = ['All', 'Delhi NCR', 'Mumbai', 'Bengaluru'];
public activeCenterId: number = 1;

  @ViewChild('canvasContainer', { static: true }) canvasContainer!: ElementRef;
  @ViewChildren('trainerCard') trainerCards!: QueryList<ElementRef>;

  // Three.js Workspaces Engine
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private heroMesh!: THREE.Mesh;
  private trainerMeshes: Map<number, THREE.Mesh> = new Map();
  private animationFrameId!: number;
  private textureLoader = new THREE.TextureLoader();

  // Data 1: Cult Passes
  public formats: PassFormat[] = [
    { title: 'Cult PRO', sub: 'Unlimited elite access', perks: ['All elite gym centers', 'At-center showers & lockers', 'Smart tracking setups'], color: '#ff3254' },
    { title: 'HRX Strength', sub: 'Core & Power engineering', perks: ['Hrithik Roshan backed science', 'High intensity conditioning', 'Heavy energy scaling'], color: '#ff7a00' },
    { title: 'Mind & Yoga', sub: 'Decompress structural alignment', perks: ['Stress reduction metrics', 'Postural correction paths', 'Therapeutic breathing'], color: '#00e5ff' }
  ];
  public cultCenters: CultCenter[] = [
  {
    id: 1,
    name: 'Cult Elite - Connaught Place',
    city: 'Delhi NCR',
    locality: 'Central Delhi',
    address: 'E-Block, Radial Road Number 2, Near Rajiv Chowk Metro, New Delhi, 110001',
    timings: '06:00 AM - 10:00 PM',
    phone: '+91 11 4059 9999',
    features: ['Olympic Lifting Zone', 'Infrared Sauna', 'HRX Turf Track'],
    lat: 28.6304,
    lng: 77.2177
  },
  {
    id: 2,
    name: 'Cult Pro - Saket District Centre',
    city: 'Delhi NCR',
    locality: 'South Delhi',
    address: 'Plot No. A-3, Sector 4, Pushp Vihar, Next to Select CityWalk, New Delhi, 110017',
    timings: '05:30 AM - 10:30 PM',
    phone: '+91 11 4160 8888',
    features: ['Boxing Ring', 'Spin Studio', 'Cafe & Recovery Bar'],
    lat: 28.5284,
    lng: 77.2192
  },
  {
    id: 3,
    name: 'Cult Elite - Bandra West',
    city: 'Mumbai',
    locality: 'Linking Road',
    address: '3rd Floor, Crystal Paradise, Off Turner Road, Bandra West, Mumbai, 400050',
    timings: '06:00 AM - 10:00 PM',
    phone: '+91 22 2640 1111',
    features: ['Yoga Shala Sanctuary', 'Cryotherapy Lab', 'Cardio Deck'],
    lat: 19.0583,
    lng: 72.8302
  },
  {
    id: 4,
    name: 'Cult Elite - HSR Layout',
    city: 'Bengaluru',
    locality: 'Sector 2',
    address: 'No. 1028, 27th Main Road, Opposite NIFT Campus, HSR Layout, Bengaluru, 560102',
    timings: '05:00 AM - 11:00 PM',
    phone: '+91 80 4965 2222',
    features: ['Massive HIIT Arena', 'Acro Yoga Terrace', 'Locker Room Lounges'],
    lat: 12.9121,
    lng: 77.6446
  }
];

  // Data 2: Cult Retail Catalog
  public selectedCategory: string = 'all';
  public isCartOpen: boolean = false;
  public cart: CartItem[] = [];
  public storeProducts: StoreItem[] = [
    { id: 101, title: 'Dropped-Shoulder Cult Hoodie', category: 'apparel', price: 2499, img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=500', badge: 'Best Seller' },
    { id: 102, title: 'Engineered Compression Shorts', category: 'apparel', price: 1499, img: 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=500' },
    { id: 103, title: 'High-Density 10mm Yoga Mat', category: 'gear', price: 1999, img: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?q=80&w=500', badge: 'New Arrival' },
    { id: 104, title: 'Pro Stainless Steel Shaker', category: 'gear', price: 999, img: 'https://images.unsplash.com/photo-1593085512500-5d55148d6f0d?q=80&w=500' },
    { id: 105, title: 'Cult Whey Isolate Chocolate', category: 'nutrition', price: 3899, img: 'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?q=80&w=500', badge: 'Premium' },
    { id: 106, title: 'Pre-Workout Igniter Blast', category: 'nutrition', price: 2199, img: 'https://images.unsplash.com/photo-1594882645126-14020914d58d?q=80&w=500' }
  ];

  // Data 3: All-inclusive Services Breakdown
  public services: GymService[] = [
    { icon: '🏋️‍♂️', name: 'Group Workouts', description: 'High-octane conditioning paths including HRX, Cardio, and Dance fitness modules.', tags: ['Community', 'Fat Burn'] },
    { icon: '🧘', name: 'Yoga & Mindfulness', description: 'Expert structural alignment focus engineered to lower cortisol levels and fix posture.', tags: ['Flexibility', 'Zen'] },
    { icon: '💪', name: 'Elite Gym Access', description: 'Unrestricted entry into premium conditioning zones featuring luxury locker facilities.', tags: ['24/7 Access', 'Luxury'] },
    { icon: '🥗', name: 'Nutrition Coaching', description: 'Tailored dynamic macronutrient tracking designed in tandem with sports nutritionists.', tags: ['Diet Track', 'Results'] },
    { icon: '🥊', name: 'Combat & Boxing', description: 'An authentic martial art conditioning track that focuses heavily on core speed.', tags: ['Agility', 'HIIT'] },
    { icon: '🏃‍♂️', name: 'Personal Coaching', description: 'One-on-one custom athletic transformations guided by certified body professionals.', tags: ['1-on-1', 'Custom Plan'] }
  ];

  // Data 4: Trainers configuration mapped with 3D elements
  public trainers: EliteTrainer[] = [
    { id: 1, name: 'Marcus Vance', role: 'Explosive HIIT Master', bio: 'Former competitive sprinter specializing in explosive thresholds.', imgUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600' },
    { id: 2, name: 'Amara Sinha', role: 'Mobility Specialist', bio: '10+ years teaching yoga anatomy, biomechanics, and deep breath control.', imgUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=600' },
    { id: 3, name: 'Vikram Rathore', role: 'Olympic Strength Lead', bio: 'National level weightlifting champion focused on pure power engineering.', imgUrl: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=600' }
  ];

  constructor(private el: ElementRef) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initThreeJSWorkspace();
    this.setupTrainer3DMeshes();
    
    // Core Timelines
    this.initHeroAndBackgroundScrolls();
    this.initStaggeredPassCards();
    this.initHorizontalShowcase();
    this.initServicesStaggerReveal();
    this.initStoreStaggerReveal();

    this.animateLoop();
    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  // Set up foundational 3D space backdrop
  private initThreeJSWorkspace(): void {
    const container = this.canvasContainer.nativeElement;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
    this.camera.position.z = 6;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const pointLight = new THREE.PointLight(0xff3254, 2, 20);
    pointLight.position.set(2, 3, 4);
    this.scene.add(pointLight);

    // Dynamic Central Sculpt
    const geometry = new THREE.TorusKnotGeometry(1.0, 0.28, 100, 16);
    const material = new THREE.MeshStandardMaterial({ color: 0xff3254, metalness: 0.85, roughness: 0.15 });
    this.heroMesh = new THREE.Mesh(geometry, material);
    this.heroMesh.position.set(0, 1.5, 0);
    this.scene.add(this.heroMesh);
  }

  // Generate WebGL Planes for Trainers
  // private setupTrainer3DMeshes(): void {
  //   this.trainerCards.forEach((cardRef, index) => {
  //     const cardEl = cardRef.nativeElement;
  //     const trainerId = parseInt(cardEl.getAttribute('data-id'), 10);
  //     const trainer = this.trainers.find(t => t.id === trainerId);
  //     if (!trainer) return;

  //     const texture = this.textureLoader.load(trainer.imgUrl);
  //     const planeGeo = new THREE.PlaneGeometry(2.2, 2.8);
  //     const planeMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.2, metalness: 0.1, side: THREE.DoubleSide });

  //     const mesh = new THREE.Mesh(planeGeo, planeMat);
  //     const xOffset = (index - 1) * 3.4; 
  //     mesh.position.set(xOffset, -10.5, 0); // Hidden deeply in scene coordinates initially
      
  //     this.scene.add(mesh);
  //     this.trainerMeshes.set(trainerId, mesh);
  //   });
  // }

  public onTrainerHover(id: number, isEntering: boolean): void {
    const mesh = this.trainerMeshes.get(id);
    if (!mesh) return;

    if (isEntering) {
      gsap.to(mesh.position, { z: 0.8, duration: 0.5, ease: 'power2.out' });
      gsap.to(mesh.rotation, { y: 0.2, x: 0.05, duration: 0.5, ease: 'power2.out' });
    } else {
      gsap.to(mesh.position, { z: 0, duration: 0.5, ease: 'power2.out' });
      gsap.to(mesh.rotation, { y: 0, x: 0, duration: 0.5, ease: 'power2.out' });
    }
  }

  // --- CONNECTED ADVANCED GSAP SEQUENCES ---
  private initHeroAndBackgroundScrolls(): void {
    const targetText = this.el.nativeElement.querySelector('.hero-animated-content');
    
    gsap.timeline({
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5
      }
    })
    .to(targetText, { scale: 1.8, opacity: 0, filter: 'blur(10px)' }, 0)
    .to(this.heroMesh.position, { z: 4, y: 2, ease: 'none' }, 0)
    .to(this.heroMesh.rotation, { x: 3, y: 2, ease: 'none' }, 0);

    // Pull trainers up alongside their respective HTML landing section scroll boundaries
    this.trainerMeshes.forEach((mesh) => {
      gsap.fromTo(mesh.position, 
        { y: -12 },
        {
          y: -5.5,
          scrollTrigger: {
            trigger: '.section-trainers',
            start: 'top bottom',
            end: 'top center',
            scrub: 1
          }
        }
      );
    });
  }

  private initStaggeredPassCards(): void {
    gsap.from('.pass-card', {
      scrollTrigger: {
        trigger: '.section-formats',
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      },
      y: 50,
      opacity: 0,
      duration: 0.6,
      stagger: 0.12,
      ease: 'power2.out'
    });
  }

  private initHorizontalShowcase(): void {
    const track = this.el.nativeElement.querySelector('.horizontal-track');
    if (!track) return;

    gsap.to(track, {
      scrollTrigger: {
        trigger: '.showcase-pin-wrapper',
        pin: true,
        scrub: 1,
        start: 'top top',
        end: () => `+=${track.offsetWidth}`
      },
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: 'none'
    });
  }

  private initServicesStaggerReveal(): void {
    gsap.from('.service-node-card', {
      scrollTrigger: {
        trigger: '.section-services',
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      },
      y: 40,
      opacity: 0,
      stagger: 0.1,
      duration: 0.6,
      ease: 'power3.out'
    });
  }

  private initStoreStaggerReveal(): void {
    gsap.from('.product-card', {
      scrollTrigger: {
        trigger: '.section-store',
        start: 'top 75%'
      },
      opacity: 0,
      y: 30,
      duration: 0.5,
      stagger: 0.08
    });
  }

  // --- RETAIL STORE LOGIC OPERATIONS ---
  public setCategory(category: string): void {
    this.selectedCategory = category;
    setTimeout(() => {
      gsap.fromTo('.product-card', { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05 });
    }, 10);
  }

  public get filteredProducts(): StoreItem[] {
    if (this.selectedCategory === 'all') return this.storeProducts;
    return this.storeProducts.filter(p => p.category === this.selectedCategory);
  }

  public toggleCart(status: boolean): void {
    this.isCartOpen = status;
    if (status) {
      gsap.to('.cart-drawer-overlay', { opacity: 1, duration: 0.3, display: 'block' });
      gsap.to('.cart-drawer-container', { x: 0, duration: 0.4, ease: 'power3.out' });
    } else {
      gsap.to('.cart-drawer-overlay', { opacity: 0, duration: 0.3, display: 'none' });
      gsap.to('.cart-drawer-container', { x: '100%', duration: 0.4, ease: 'power3.in' });
    }
  }

  public addToCart(product: StoreItem): void {
    const existing = this.cart.find(item => item.product.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({ product, quantity: 1, selectedSize: 'L' });
    }
    this.toggleCart(true);
  }

  public removeFromCart(productId: number): void {
    this.cart = this.cart.filter(item => item.product.id !== productId);
  }

  public get cartTotalPrice(): number { return this.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0); }
  public get totalCartCount(): number { return this.cart.reduce((sum, item) => sum + item.quantity, 0); }

  private animateLoop(): void {
    this.animationFrameId = requestAnimationFrame(() => this.animateLoop());
    if (this.heroMesh) {
      this.heroMesh.rotation.y += 0.004;
      // this.heroMesh.rotation.x += 0.002;
    }
    // this.renderer.render(this.scene, this.camera);



  
 

  // Keep the 3D meshes glued to the HTML layouts during scroll movements
  this.updateMeshPositionsToMatchHTML();

  this.renderer.render(this.scene, this.camera);




  }

  private onWindowResize(): void {
    const container = this.canvasContainer.nativeElement;
    this.camera.aspect = container.clientWidth / container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(container.clientWidth, container.clientHeight);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onWindowResize.bind(this));
    cancelAnimationFrame(this.animationFrameId);
    ScrollTrigger.getAll().forEach(t => t.kill());
    if (this.renderer) this.renderer.dispose();
  }



//   private setupTrainer3DMeshes(): void {
//   this.textureLoader.setCrossOrigin('anonymous');

//   this.trainerCards.forEach((cardRef) => {
//     const cardEl = cardRef.nativeElement;
//     const trainerId = parseInt(cardEl.getAttribute('data-id'), 10);
//     const trainer = this.trainers.find(t => t.id === trainerId);
//     if (!trainer) return;

//     // 1. Create the 3D plane mesh
//     const planeGeo = new THREE.PlaneGeometry(1, 1); // Start with a base size scale of 1
//     const planeMat = new THREE.MeshStandardMaterial({
//       color: 0x1a1a24,
//       side: THREE.DoubleSide
//     });
//     const mesh = new THREE.Mesh(planeGeo, planeMat);
    
//     this.scene.add(mesh);
//     this.trainerMeshes.set(trainerId, mesh);

//     // 2. Load the texture map safely
//     this.textureLoader.load(trainer.imgUrl, (texture) => {
//       (texture as any).encoding = 3001;
//       // texture.colorSpace = THREE.SRGBColorSpace;
//       planeMat.map = texture;
//       planeMat.needsUpdate = true;
//     });
//   });

//   // Run an immediate update layout pass
//   this.updateMeshPositionsToMatchHTML();
// }

// NEW METHOD: This maps the Three.js 3D positions directly onto your HTML placeholders!
// private updateMeshPositionsToMatchHTML(): void {
//   this.trainerCards.forEach((cardRef) => {
//     const cardEl = cardRef.nativeElement;
//     const placeholder = cardEl.querySelector('.webgl-canvas-placeholder');
//     const trainerId = parseInt(cardEl.getAttribute('data-id'), 10);
//     const mesh = this.trainerMeshes.get(trainerId);

//     if (!mesh || !placeholder) return;

//     // Get the exact pixels of the placeholder box on the screen
//     const rect = placeholder.getBoundingClientRect();

//     // Convert pixel screen coordinates into Three.js 3D space world coordinates
//     const x = ((rect.left + rect.width / 2) / window.innerWidth) * 2 - 1;
//     const y = -((rect.top + rect.height / 2) / window.innerHeight) * 2 + 1;

//     const vector = new THREE.Vector3(x, y, 0.5).unproject(this.camera);
//     const dir = vector.sub(this.camera.position).normalize();
//     const distance = -this.camera.position.z / dir.z;
//     const pos = this.camera.position.clone().add(dir.multiplyScalar(distance));

//     // Position the 3D image mesh right over the HTML placeholder box!
//     mesh.position.set(pos.x, pos.y, 0);

//     // Dynamic Scale matching: ensures the image size matches the box bounds perfectly
//     const widthVector = new THREE.Vector3(x + (rect.width / window.innerWidth), y, 0.5).unproject(this.camera);
//     const widthDir = widthVector.sub(this.camera.position).normalize();
//     const widthDistance = -this.camera.position.z / widthDir.z;
//     const widthPos = this.camera.position.clone().add(widthDir.multiplyScalar(widthDistance));
    
//     mesh.scale.set(Math.abs(widthPos.x - pos.x) * 2, Math.abs(widthPos.x - pos.x) * 2.5, 1);
//   });
// }

private setupTrainer3DMeshes(): void {
  this.textureLoader.setCrossOrigin('anonymous');

  this.trainerCards.forEach((cardRef) => {
    const cardEl = cardRef.nativeElement;
    const trainerId = parseInt(cardEl.getAttribute('data-id'), 10);
    const trainer = this.trainers.find(t => t.id === trainerId);
    if (!trainer) return;

    // Start with a standard plane aspect ratio size box
    const planeGeo = new THREE.PlaneGeometry(1, 1);
    const planeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, // White baseline to show texture cleanly
      side: THREE.DoubleSide,
      roughness: 0.3,
      metalness: 0.1
    });
    
    const mesh = new THREE.Mesh(planeGeo, planeMat);
    this.scene.add(mesh);
    this.trainerMeshes.set(trainerId, mesh);

    // Load the texture safely using cross-origin rules
    this.textureLoader.load(
      trainer.imgUrl, 
      (texture) => {
        (texture as any).encoding = 3001; // sRGB Encoding constant
        planeMat.map = texture;
        planeMat.needsUpdate = true;
      },
      undefined,
      (err) => {
        // Fallback color if the image URL fails to load or gets blocked by CORS
        console.error("Texture load failed, applying backup color fill.");
        planeMat.color.setHex(0xff3254); 
        planeMat.needsUpdate = true;
      }
    );
  });

  // Force an immediate layout update pass
  setTimeout(() => {
    this.updateMeshPositionsToMatchHTML();
  }, 100);
}

private updateMeshPositionsToMatchHTML(): void {
  this.trainerCards.forEach((cardRef, index) => {
    const cardEl = cardRef.nativeElement;
    const placeholder = cardEl.querySelector('.webgl-canvas-placeholder');
    const trainerId = parseInt(cardEl.getAttribute('data-id'), 10);
    const mesh = this.trainerMeshes.get(trainerId);

    if (!mesh) return;

    let rect = placeholder ? placeholder.getBoundingClientRect() : null;

    // FALLBACK SAFETY: If the HTML is reporting 0 width/height on load, 
    // manually mock positions so they don't vanish!
    if (!rect || rect.width === 0 || rect.height === 0) {
      const fallbackX = (index - 1) * 3.5;
      mesh.position.set(fallbackX, -4.5, 0);
      mesh.scale.set(2.4, 3.2, 1);
      return;
    }

    // Convert pixel screen bounds directly into uniform WebGL 3D space coordinates
    const x = ((rect.left + rect.width / 2) / window.innerWidth) * 2 - 1;
    const y = -((rect.top + rect.height / 2) / window.innerHeight) * 2 + 1;

    const vector = new THREE.Vector3(x, y, 0.5).unproject(this.camera);
    const dir = vector.sub(this.camera.position).normalize();
    const distance = -this.camera.position.z / dir.z;
    const pos = this.camera.position.clone().add(dir.multiplyScalar(distance));

    // Stick the 3D plane right over the HTML coordinates
    mesh.position.set(pos.x, pos.y, 0);

    // Scale calculations to perfectly match your CSS box layout
    const widthVector = new THREE.Vector3(x + (rect.width / window.innerWidth), y, 0.5).unproject(this.camera);
    const widthDir = widthVector.sub(this.camera.position).normalize();
    const widthDistance = -this.camera.position.z / widthDir.z;
    const widthPos = this.camera.position.clone().add(widthDir.multiplyScalar(widthDistance));
    
    const calculatedWidth = Math.abs(widthPos.x - pos.x) * 2;
    const calculatedHeight = calculatedWidth * (rect.height / rect.width);
    
    mesh.scale.set(calculatedWidth, calculatedHeight, 1);
  });
}

public get filteredCenters(): CultCenter[] {
  return this.cultCenters.filter(center => {
    const matchesCity = this.selectedCityFilter === 'All' || center.city === this.selectedCityFilter;
    const matchesSearch = center.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                          center.locality.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                          center.address.toLowerCase().includes(this.searchQuery.toLowerCase());
    return matchesCity && matchesSearch;
  });
}

// Method to switch centers and animate the change
public selectCenter(centerId: number): void {
  this.activeCenterId = centerId;
  
  // Triggers a brief GSAP snap animation on the highlighted card details panel
  gsap.fromTo('.map-data-highlight-box', 
    { opacity: 0, x: 20 }, 
    { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }
  );

  // Optional: If you want to subtly alter your Three.js main mesh color based on location selection
  if (this.heroMesh) {
    const brandColors = [0xff3254, 0x00e5ff, 0xff7a00, 0xa855f7];
    const pickedColor = brandColors[centerId % brandColors.length];
    gsap.to((this.heroMesh.material as any).color, {
      r: ((pickedColor >> 16) & 255) / 255,
      g: ((pickedColor >> 8) & 255) / 255,
      b: (pickedColor & 255) / 255,
      duration: 0.6
    });
  }
}

// Handle search values typed inside the search input
public onSearchInput(event: Event): void {
  this.searchQuery = (event.target as HTMLInputElement).value;
}

}
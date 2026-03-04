import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Main application class
class ProductConfiguratorApp {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.model = null;
    this.mixer = null;
    
    // Configuration state
    this.configuration = {
      colors: {},
      materials: {},
      cameraPosition: new THREE.Vector3(0, 0, 5),
      exploded: false
    };
    
    // UI elements
    this.colorPickers = {};
    this.materialSelectors = {};
    
    this.init();
  }

  init() {
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf0f0f0);
    
    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.copy(this.configuration.cameraPosition);
    
    // Create renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    document.body.appendChild(this.renderer.domElement);
    
    // Add orbit controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    
    // Add lighting
    this.addLighting();
    
    // Load model
    this.loadModel();
    
    // Setup UI
    this.setupUI();
    
    // Start render loop
    this.animate();
    
    // Handle window resize
    window.addEventListener('resize', () => this.onWindowResize());
  }

  addLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
    
    // Additional lights for better 3D effect
    const backLight = new THREE.DirectionalLight(0xffffff, 0.4);
    backLight.position.set(-1, -1, -1);
    this.scene.add(backLight);
  }

  loadModel() {
    const loader = new GLTFLoader();
    
    // For now, we'll create a simple placeholder model
    // In a real implementation, you would load an actual GLTF model
    this.createPlaceholderModel();
  }

  createPlaceholderModel() {
    // Create a simple chair-like model as placeholder
    const group = new THREE.Group();
    
    // Seat
    const seatGeometry = new THREE.BoxGeometry(1, 0.1, 1);
    const seatMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const seat = new THREE.Mesh(seatGeometry, seatMaterial);
    seat.name = 'seat';
    group.add(seat);
    
    // Back rest
    const backGeometry = new THREE.BoxGeometry(1, 0.8, 0.1);
    const backMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const back = new THREE.Mesh(backGeometry, backMaterial);
    back.position.y = 0.45;
    back.position.z = -0.45;
    back.name = 'back';
    group.add(back);
    
    // Legs
    const legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    
    const leg1 = new THREE.Mesh(legGeometry, legMaterial);
    leg1.position.set(0.4, -0.25, 0.4);
    leg1.name = 'leg_front_right';
    group.add(leg1);
    
    const leg2 = new THREE.Mesh(legGeometry, legMaterial);
    leg2.position.set(-0.4, -0.25, 0.4);
    leg2.name = 'leg_front_left';
    group.add(leg2);
    
    const leg3 = new THREE.Mesh(legGeometry, legMaterial);
    leg3.position.set(0.4, -0.25, -0.4);
    leg3.name = 'leg_back_right';
    group.add(leg3);
    
    const leg4 = new THREE.Mesh(legGeometry, legMaterial);
    leg4.position.set(-0.4, -0.25, -0.4);
    leg4.name = 'leg_back_left';
    group.add(leg4);
    
    // Arm rests
    const armGeometry = new THREE.BoxGeometry(0.1, 0.6, 0.8);
    const armMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    
    const armRight = new THREE.Mesh(armGeometry, armMaterial);
    armRight.position.set(0.55, 0.3, 0);
    armRight.name = 'arm_rest_right';
    group.add(armRight);
    
    const armLeft = new THREE.Mesh(armGeometry, armMaterial);
    armLeft.position.set(-0.55, 0.3, 0);
    armLeft.name = 'arm_rest_left';
    group.add(armLeft);
    
    this.model = group;
    this.scene.add(this.model);
    
    // Store original positions for explode view
    this.originalPositions = new Map();
    this.model.traverse((child) => {
      if (child.isMesh) {
        this.originalPositions.set(child, child.position.clone());
      }
    });
  }

  setupUI() {
    // Create UI container
    const uiContainer = document.createElement('div');
    uiContainer.id = 'ui-container';
    uiContainer.style.cssText = `
      position: absolute;
      top: 10px;
      left: 10px;
      width: 300px;
      background: rgba(255, 255, 255, 0.9);
      padding: 15px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    `;
    document.body.appendChild(uiContainer);
    
    // Add title
    const title = document.createElement('h2');
    title.textContent = '3D Product Configurator';
    uiContainer.appendChild(title);
    
    // Add color pickers
    this.addColorPickers(uiContainer);
    
    // Add material selectors
    this.addMaterialSelectors(uiContainer);
    
    // Add explode toggle
    this.addExplodeToggle(uiContainer);
    
    // Add save/load buttons
    this.addSaveLoadButtons(uiContainer);
  }

  addColorPickers(container) {
    const colorSection = document.createElement('div');
    colorSection.innerHTML = '<h3>Colors</h3>';
    
    // Define parts that can have their color changed
    const parts = ['seat', 'back', 'leg_front_right', 'leg_front_left', 'leg_back_right', 'leg_back_left', 'arm_rest_right', 'arm_rest_left'];
    
    parts.forEach(partName => {
      const label = document.createElement('label');
      label.textContent = `${partName}: `;
      label.style.display = 'block';
      label.style.marginBottom = '5px';
      
      const input = document.createElement('input');
      input.type = 'color';
      input.value = '#8B4513'; // Default brown
      input.dataset.part = partName;
      input.style.marginLeft = '10px';
      
      input.addEventListener('change', (e) => {
        this.changePartColor(partName, e.target.value);
      });
      
      label.appendChild(input);
      colorSection.appendChild(label);
      
      // Store reference to color picker
      this.colorPickers[partName] = input;
    });
    
    container.appendChild(colorSection);
  }

  addMaterialSelectors(container) {
    const materialSection = document.createElement('div');
    materialSection.innerHTML = '<h3>Materials</h3>';
    
    // Define parts that can have their material changed
    const parts = ['seat', 'back', 'leg_front_right', 'leg_front_left', 'leg_back_right', 'leg_back_left', 'arm_rest_right', 'arm_rest_left'];
    
    parts.forEach(partName => {
      const label = document.createElement('label');
      label.textContent = `${partName}: `;
      label.style.display = 'block';
      label.style.marginBottom = '5px';
      
      const select = document.createElement('select');
      select.dataset.part = partName;
      select.style.marginLeft = '10px';
      
      // Add material options
      const materials = [
        { value: 'matte', text: 'Matte' },
        { value: 'glossy', text: 'Glossy' },
        { value: 'metal', text: 'Metal' },
        { value: 'plastic', text: 'Plastic' }
      ];
      
      materials.forEach(mat => {
        const option = document.createElement('option');
        option.value = mat.value;
        option.textContent = mat.text;
        select.appendChild(option);
      });
      
      select.addEventListener('change', (e) => {
        this.changePartMaterial(partName, e.target.value);
      });
      
      label.appendChild(select);
      materialSection.appendChild(label);
      
      // Store reference to material selector
      this.materialSelectors[partName] = select;
    });
    
    container.appendChild(materialSection);
  }

  addExplodeToggle(container) {
    const explodeSection = document.createElement('div');
    explodeSection.innerHTML = '<h3>Explode View</h3>';
    
    const label = document.createElement('label');
    label.style.display = 'block';
    label.style.marginBottom = '10px';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'explode-toggle';
    
    const checkboxLabel = document.createElement('span');
    checkboxLabel.textContent = ' Enable Explode View';
    checkboxLabel.style.marginLeft = '5px';
    
    checkbox.addEventListener('change', (e) => {
      this.toggleExplodeView(e.target.checked);
    });
    
    label.appendChild(checkbox);
    label.appendChild(checkboxLabel);
    explodeSection.appendChild(label);
    
    container.appendChild(explodeSection);
  }

  addSaveLoadButtons(container) {
    const buttonSection = document.createElement('div');
    buttonSection.innerHTML = '<h3>Saved Configurations</h3>';
    
    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Save Configuration';
    saveBtn.style.display = 'block';
    saveBtn.style.marginBottom = '5px';
    saveBtn.style.padding = '5px 10px';
    
    saveBtn.addEventListener('click', () => {
      this.saveConfiguration();
    });
    
    const loadBtn = document.createElement('button');
    loadBtn.textContent = 'Load Configuration';
    loadBtn.style.display = 'block';
    loadBtn.style.padding = '5px 10px';
    
    loadBtn.addEventListener('click', () => {
      this.loadConfiguration();
    });
    
    buttonSection.appendChild(saveBtn);
    buttonSection.appendChild(loadBtn);
    container.appendChild(buttonSection);
  }

  changePartColor(partName, colorValue) {
    this.model.traverse((child) => {
      if (child.isMesh && child.name === partName) {
        child.material.color.set(colorValue);
        this.configuration.colors[partName] = colorValue;
      }
    });
  }

  changePartMaterial(partName, materialType) {
    this.model.traverse((child) => {
      if (child.isMesh && child.name === partName) {
        let newMaterial;
        
        switch (materialType) {
          case 'matte':
            newMaterial = new THREE.MeshStandardMaterial({
              color: child.material.color,
              roughness: 0.9,
              metalness: 0.1
            });
            break;
          case 'glossy':
            newMaterial = new THREE.MeshStandardMaterial({
              color: child.material.color,
              roughness: 0.2,
              metalness: 0.1
            });
            break;
          case 'metal':
            newMaterial = new THREE.MeshStandardMaterial({
              color: child.material.color,
              roughness: 0.3,
              metalness: 0.9
            });
            break;
          case 'plastic':
            newMaterial = new THREE.MeshStandardMaterial({
              color: child.material.color,
              roughness: 0.5,
              metalness: 0.2
            });
            break;
          default:
            newMaterial = child.material;
        }
        
        child.material = newMaterial;
        this.configuration.materials[partName] = materialType;
      }
    });
  }

  toggleExplodeView(enabled) {
    this.configuration.exploded = enabled;
    
    this.model.traverse((child) => {
      if (child.isMesh) {
        const originalPos = this.originalPositions.get(child);
        if (!originalPos) return;
        
        if (enabled) {
          // Calculate explode direction based on the center
          const direction = new THREE.Vector3().copy(child.position).normalize();
          direction.multiplyScalar(1.5); // Scale factor for explosion
          
          // Animate to exploded position
          this.animateToPosition(child, new THREE.Vector3(
            originalPos.x + direction.x,
            originalPos.y + direction.y,
            originalPos.z + direction.z
          ));
        } else {
          // Animate back to original position
          this.animateToPosition(child, originalPos);
        }
      }
    });
  }

  animateToPosition(object, targetPosition) {
    const startPos = object.position.clone();
    const duration = 1000; // ms
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Simple linear interpolation
      object.position.lerpVectors(startPos, targetPosition, progress);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }

  saveConfiguration() {
    // Save current configuration to localStorage
    const configToSave = {
      colors: this.configuration.colors,
      materials: this.configuration.materials,
      cameraPosition: this.camera.position.clone(),
      cameraRotation: this.camera.rotation.clone(),
      exploded: this.configuration.exploded
    };
    
    localStorage.setItem('productConfig', JSON.stringify(configToSave));
    alert('Configuration saved!');
  }

  loadConfiguration() {
    const savedConfig = localStorage.getItem('productConfig');
    if (!savedConfig) {
      alert('No saved configuration found.');
      return;
    }
    
    const config = JSON.parse(savedConfig);
    
    // Apply saved colors
    Object.keys(config.colors).forEach(partName => {
      this.colorPickers[partName].value = config.colors[partName];
      this.changePartColor(partName, config.colors[partName]);
    });
    
    // Apply saved materials
    Object.keys(config.materials).forEach(partName => {
      this.materialSelectors[partName].value = config.materials[partName];
      this.changePartMaterial(partName, config.materials[partName]);
    });
    
    // Apply saved camera position
    this.camera.position.copy(config.cameraPosition);
    this.camera.rotation.copy(config.cameraRotation);
    this.controls.target.set(0, 0, 0);
    
    // Apply explode state
    document.getElementById('explode-toggle').checked = config.exploded;
    this.toggleExplodeView(config.exploded);
    
    alert('Configuration loaded!');
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    if (this.controls) {
      this.controls.update(); // Only required if enableDamping is true
    }
    
    this.renderer.render(this.scene, this.camera);
  }
}

// Initialize the app when the page loads
window.addEventListener('load', () => {
  new ProductConfiguratorApp();
});
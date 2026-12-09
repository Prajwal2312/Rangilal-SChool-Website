'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useT, useLang } from '@/lib/lang';

const ZONES = [
  {
    id: 'overview',
    icon: '🏛️',
    titleEn: 'Campus Overview',
    titleNe: 'सम्पूर्ण विद्यालय परिसर',
    descEn: 'Illustrative conceptual overview of Shree Rangilal Secondary School campus in Shivraj-11, Kapilvastu.',
    descNe: 'शिवराज–११, कपिलवस्तुमा अवस्थित श्री रंगीलाल माध्यमिक विद्यालय परिसरको प्रतीकात्मक ३डी नमुना।',
    cameraPos: [14, 11, 16],
    targetPos: [0, 1, 0],
  },
  {
    id: 'classrooms',
    icon: '🏫',
    titleEn: 'Main Academic Block',
    titleNe: 'मुख्य शैक्षिक भवन तथा कक्षाकोठा',
    descEn: 'Bright, ventilated classrooms serving Grades 1 to 10 in Basic and Secondary academic streams.',
    descNe: 'कक्षा १ देखि १० सम्मका विद्यार्थीहरूका लागि उज्याला र खुला कक्षाकोठाहरू।',
    cameraPos: [0, 5.5, 11],
    targetPos: [0, 2, -2],
  },
  {
    id: 'library',
    icon: '📚',
    titleEn: 'School Library Wing',
    titleNe: 'विद्यालय पुस्तकालय कक्ष',
    descEn: 'Curriculum textbooks, reference materials, literature, and quiet reading space for students.',
    descNe: 'पाठ्यपुस्तक, सन्दर्भ पुस्तक, बाल साहित्य र शान्त अध्ययन कक्ष।',
    cameraPos: [-9, 5, 7],
    targetPos: [-4.8, 1.5, -1],
  },
  {
    id: 'lab',
    icon: '💻',
    titleEn: 'Computer & Science Lab',
    titleNe: 'कम्प्युटर तथा प्रविधि प्रयोगशाला',
    descEn: 'Hands-on computer literacy and practical IT sessions for upper basic and secondary students.',
    descNe: 'आधारभूत तथा माध्यमिक तहका विद्यार्थीका लागि व्यावहारिक कम्प्युटर शिक्षा कक्ष।',
    cameraPos: [9, 5, 7],
    targetPos: [4.8, 1.5, -1],
  },
  {
    id: 'playground',
    icon: '⚽',
    titleEn: 'Sports & Assembly Ground',
    titleNe: 'खेल मैदान तथा प्रार्थना स्थल',
    descEn: 'Open ground for daily morning assembly, football, volleyball, kabaddi, and annual sports week.',
    descNe: 'दैनिक प्रार्थना सभा, फुटबल, भलिबल, कबड्डी र वार्षिक खेलकुद सप्ताहका लागि खुला मैदान।',
    cameraPos: [6, 7, 13],
    targetPos: [0, 0.2, 4.5],
  },
];

export default function CampusTourPage() {
  const t = useT();
  const { lang } = useLang();
  const ts = t.tourSec;

  const mountRef = useRef(null);
  const camTargetRef = useRef({ cam: [14, 11, 16], look: [0, 1, 0] });
  const yawOffsetRef = useRef(0);

  const [activeZone, setActiveZone] = useState(ZONES[0]);
  const [viewMode, setViewMode] = useState('3d');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const z = activeZone;
    camTargetRef.current = { cam: z.cameraPos, look: z.targetPos };
    yawOffsetRef.current = 0;
  }, [activeZone]);

  useEffect(() => {
    if (viewMode !== '3d' || !mountRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch {
      setWebglUnavailable(true);
      setViewMode('2d');
      return;
    }

    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0E1B33');
    scene.fog = new THREE.Fog('#0E1B33', 24, 58);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(14, 11, 16);

    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffe7b3, 1.0);
    sun.position.set(12, 18, 10);
    scene.add(sun);

    // Ground & Courtyard (Illustrative conceptual geometry)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 32),
      new THREE.MeshLambertMaterial({ color: '#1F3A2B' })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.12, 7),
      new THREE.MeshLambertMaterial({ color: '#D8C9A8' })
    );
    courtyard.position.set(0, 0.06, 4.5);
    scene.add(courtyard);

    const navyMat = new THREE.MeshLambertMaterial({ color: '#172947' });
    const wallMat = new THREE.MeshLambertMaterial({ color: '#F3EFE4' });
    const goldMat = new THREE.MeshLambertMaterial({ color: '#D9B66F' });
    const roofMat = new THREE.MeshLambertMaterial({ color: '#8A3B2B' });

    // Main Academic Building
    const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 3.4), wallMat);
    mainBlock.position.set(0, 1.8, -2);
    scene.add(mainBlock);

    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.45, 3.8), roofMat);
    mainRoof.position.set(0, 3.82, -2);
    scene.add(mainRoof);

    const crestBand = new THREE.Mesh(new THREE.BoxGeometry(6, 0.25, 0.2), goldMat);
    crestBand.position.set(0, 3.3, -0.25);
    scene.add(crestBand);

    // Library Wing (Left)
    const libraryWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 4.2), wallMat);
    libraryWing.position.set(-5.2, 1.4, -0.5);
    scene.add(libraryWing);
    const libRoof = new THREE.Mesh(new THREE.BoxGeometry(4, 0.35, 4.6), navyMat);
    libRoof.position.set(-5.2, 2.95, -0.5);
    scene.add(libRoof);

    // Computer Lab Wing (Right)
    const labWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 4.2), wallMat);
    labWing.position.set(5.2, 1.4, -0.5);
    scene.add(labWing);
    const labRoof = new THREE.Mesh(new THREE.BoxGeometry(4, 0.35, 4.6), navyMat);
    labRoof.position.set(5.2, 2.95, -0.5);
    scene.add(labRoof);

    // Campus Gate Pillars
    const pillarGeo = new THREE.BoxGeometry(0.5, 2.2, 0.5);
    const leftPillar = new THREE.Mesh(pillarGeo, goldMat);
    leftPillar.position.set(-2, 1.1, 9.5);
    const rightPillar = new THREE.Mesh(pillarGeo, goldMat);
    rightPillar.position.set(2, 1.1, 9.5);
    scene.add(leftPillar, rightPillar);

    // Flagpole in Assembly Courtyard
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 10), goldMat);
    pole.position.set(0, 2.1, 1.5);
    scene.add(pole);

    // Drag-to-orbit interaction
    let dragging = false;
    let lastX = 0;
    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const x = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
      yawOffsetRef.current += (x - lastX) * 0.008;
      lastX = x;
    };
    const onUp = () => { dragging = false; };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const lookVec = new THREE.Vector3(0, 1, 0);
    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      const { cam, look } = camTargetRef.current;
      const angle = yawOffsetRef.current;
      const dx = cam[0] - look[0];
      const dz = cam[2] - look[2];
      const targetX = look[0] + dx * Math.cos(angle) - dz * Math.sin(angle);
      const targetZ = look[2] + dx * Math.sin(angle) + dz * Math.cos(angle);

      const lerpFactor = prefersReduced ? 1 : 0.08;
      camera.position.x += (targetX - camera.position.x) * lerpFactor;
      camera.position.y += (cam[1] - camera.position.y) * lerpFactor;
      camera.position.z += (targetZ - camera.position.z) * lerpFactor;

      lookVec.x += (look[0] - lookVec.x) * lerpFactor;
      lookVec.y += (look[1] - lookVec.y) * lerpFactor;
      lookVec.z += (look[2] - lookVec.z) * lerpFactor;
      camera.lookAt(lookVec);

      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [viewMode]);

  return (
    <section className="pg">
      <div className="wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
          <div>
            <span className="sec-eyebrow">{ts.eyebrow}</span>
            <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', margin: '0 0 8px' }}>{ts.title}</h1>
            <p style={{ maxWidth: '66ch', color: 'var(--mut)', margin: 0 }}>{ts.sub}</p>
          </div>

          <div className="row">
            <button
              type="button"
              className={`filter-btn ${viewMode === '3d' ? 'active' : ''}`}
              onClick={() => setViewMode('3d')}
              disabled={webglUnavailable}
            >
              🧭 {lang === 'ne' ? '३डी दृश्य' : 'Interactive 3D View'}
            </button>
            <button
              type="button"
              className={`filter-btn ${viewMode === '2d' ? 'active' : ''}`}
              onClick={() => setViewMode('2d')}
            >
              🖼️ {lang === 'ne' ? 'फोटो र कार्ड दृश्य' : '2D Photo & Card View'}
            </button>
          </div>
        </div>

        {/* Conceptual Model Transparency Banner */}
        <div className="card" style={{ borderLeft: '4px solid var(--c-gold)', backgroundColor: 'var(--bg-subtle)', padding: '12px 18px', marginBottom: 22 }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            ℹ️ {ts.disclaimer}
          </span>
        </div>

        {/* Zone Navigation Buttons */}
        <div className="filter-bar" role="tablist" aria-label="Campus Tour Stations">
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              role="tab"
              aria-selected={activeZone.id === z.id}
              className={`filter-btn ${activeZone.id === z.id ? 'active' : ''}`}
              onClick={() => setActiveZone(z)}
            >
              {z.icon} {lang === 'ne' ? z.titleNe : z.titleEn}
            </button>
          ))}
        </div>

        {viewMode === '3d' && !webglUnavailable ? (
          <div className="campus-3d-stage" style={{ marginBottom: 28 }}>
            <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} aria-label="Interactive 3D Campus Model" />
            <div className="campus-3d-overlay">
              <div className="card" style={{ padding: '14px 18px', maxWidth: 460, background: 'rgba(16, 29, 53, 0.9)', color: '#FFFFFF', borderColor: 'var(--c-gold)' }}>
                <strong style={{ color: 'var(--c-gold)', display: 'block', marginBottom: 4 }}>
                  {activeZone.icon} {lang === 'ne' ? activeZone.titleNe : activeZone.titleEn}
                </strong>
                <span style={{ fontSize: '0.88rem', color: '#E2E8F0' }}>
                  {lang === 'ne' ? activeZone.descNe : activeZone.descEn}
                </span>
              </div>
              <button
                type="button"
                className="btn gold"
                style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                onClick={() => {
                  yawOffsetRef.current = 0;
                  setActiveZone({ ...ZONES[0] });
                }}
              >
                🔄 {lang === 'ne' ? 'दृश्य रिसेट गर्नुहोस्' : 'Reset Camera'}
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden', border: '2px solid var(--c-gold-border)', marginBottom: 28 }}>
            <img src="/images/campus-hero.svg" alt="Shree Rangilal Campus Visual" style={{ width: '100%', maxHeight: 360, objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: '20px 24px' }}>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
                {activeZone.icon} {lang === 'ne' ? activeZone.titleNe : activeZone.titleEn}
              </h2>
              <p style={{ margin: 0 }}>{lang === 'ne' ? activeZone.descNe : activeZone.descEn}</p>
            </div>
          </div>
        )}

        {/* Facility Quick Cards */}
        <div className="grid">
          {ZONES.slice(1).map((z) => (
            <button
              type="button"
              key={z.id}
              className="facility-card"
              onClick={() => setActiveZone(z)}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: activeZone.id === z.id ? 'var(--c-gold)' : 'var(--line)',
                borderWidth: activeZone.id === z.id ? '2px' : '1px',
              }}
            >
              <div className="facility-icon">{z.icon}</div>
              <h3 style={{ fontSize: '1.14rem', marginBottom: 6 }}>
                {lang === 'ne' ? z.titleNe : z.titleEn}
              </h3>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                {lang === 'ne' ? z.descNe : z.descEn}
              </p>
            </button>
          ))}
        </div>

        <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/gallery" className="btn">{t.gallerySec.all} →</Link>
          <Link href="/enquiry" className="btn gold">{t.hero.admissions}</Link>
        </div>
      </div>
    </section>
  );
}

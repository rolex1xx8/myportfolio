import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface CharacterRigProps {
  /** Scroll-scrubbed timeline progress [0, 1] */
  progressRef: React.MutableRefObject<number>;
  /** Panel slide progress [0, 1] synced with the DOM panel */
  panelProgressRef: React.MutableRefObject<number>;
}

const UPPER_ARM_LEN = 0.30;
const FOREARM_LEN = 0.28;
const THIGH_LEN = 0.36;
const SHIN_LEN = 0.35;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Analytical 2-bone arm IK in the XY plane (character faces -X).
 * Arms hang along -Y at rotation.z = 0; negative rotation.z swings forward toward -X.
 * Returns local shoulder Z, local elbow Z, and world forearm Z for wrist alignment.
 */
function solveArmIK(
  targetX: number,
  targetY: number,
  upperLen: number,
  lowerLen: number,
  torsoWorldZ: number
): { shoulderZ: number; elbowZ: number; forearmWorldZ: number } {
  const maxReach = (upperLen + lowerLen) * 0.98;
  const minReach = Math.abs(upperLen - lowerLen) + 0.05;
  const dist = THREE.MathUtils.clamp(
    Math.hypot(targetX, targetY),
    minReach,
    maxReach
  );

  // World Z angle for a -Y vector (0, -dist) to land at (targetX, targetY):
  // x' = dist * sin(phi), y' = -dist * cos(phi) => phi = atan2(targetX, -targetY)
  const phi = Math.atan2(targetX, -targetY);

  const cosAlpha = THREE.MathUtils.clamp(
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) /
      (2 * upperLen * dist),
    -1,
    1
  );
  const alpha = Math.acos(cosAlpha);

  const cosBeta = THREE.MathUtils.clamp(
    (upperLen * upperLen + lowerLen * lowerLen - dist * dist) /
      (2 * upperLen * lowerLen),
    -1,
    1
  );
  const beta = Math.acos(cosBeta);

  // Elbow drops naturally below the shoulder-to-hand line
  const shoulderWorldZ = phi + alpha;
  // Forearm bends upward toward the hand (negative Z relative to upper arm)
  const elbowLocalZ = -(Math.PI - beta);
  const forearmWorldZ = shoulderWorldZ + elbowLocalZ;

  return {
    shoulderZ: shoulderWorldZ - torsoWorldZ,
    elbowZ: elbowLocalZ,
    forearmWorldZ,
  };
}

interface SneakerProps {
  whiteMat: THREE.Material;
  soleMat: THREE.Material;
  blueAccentMat: THREE.Material;
  laceMat: THREE.Material;
}

const Sneaker: React.FC<SneakerProps> = ({
  whiteMat,
  soleMat,
  blueAccentMat,
  laceMat,
}) => (
  <group>
    {/* Rubber midsole / outsole (bottom at y = 0) */}
    <mesh position={[-0.045, 0.022, 0]} material={soleMat}>
      <boxGeometry args={[0.24, 0.044, 0.112]} />
    </mesh>
    {/* Blue outsole heel accent */}
    <mesh position={[0.055, 0.016, 0]} material={blueAccentMat}>
      <boxGeometry args={[0.055, 0.024, 0.115]} />
    </mesh>
    {/* Main sneaker upper */}
    <mesh
      position={[-0.035, 0.066, 0]}
      rotation={[0, 0, Math.PI / 2]}
      material={whiteMat}
    >
      <capsuleGeometry args={[0.046, 0.12, 8, 14]} />
    </mesh>
    {/* Rounded toe box */}
    <mesh
      position={[-0.125, 0.052, 0]}
      rotation={[0, 0, Math.PI / 2]}
      material={whiteMat}
    >
      <capsuleGeometry args={[0.04, 0.04, 8, 12]} />
    </mesh>
    {/* Blue side stripe accents */}
    <mesh
      position={[-0.02, 0.07, 0.052]}
      rotation={[0, 0, -0.22]}
      material={blueAccentMat}
    >
      <boxGeometry args={[0.085, 0.015, 0.012]} />
    </mesh>
    <mesh
      position={[-0.02, 0.07, -0.052]}
      rotation={[0, 0, -0.22]}
      material={blueAccentMat}
    >
      <boxGeometry args={[0.085, 0.015, 0.012]} />
    </mesh>
    {/* Blue heel tab */}
    <mesh position={[0.068, 0.092, 0]} material={blueAccentMat}>
      <boxGeometry args={[0.026, 0.044, 0.072]} />
    </mesh>
    {/* Tongue & laces */}
    <mesh
      position={[-0.055, 0.102, 0]}
      rotation={[0, 0, 0.45]}
      material={whiteMat}
    >
      <boxGeometry args={[0.04, 0.052, 0.068]} />
    </mesh>
    <mesh
      position={[-0.062, 0.12, 0]}
      rotation={[0, 0, 0.45]}
      material={blueAccentMat}
    >
      <boxGeometry args={[0.022, 0.02, 0.042]} />
    </mesh>
    <mesh
      position={[-0.08, 0.09, 0]}
      rotation={[0, 0, 0.25]}
      material={laceMat}
    >
      <boxGeometry args={[0.06, 0.014, 0.064]} />
    </mesh>
  </group>
);

interface HandProps {
  skinMat: THREE.Material;
  isLeft: boolean;
}

const ArticulatedHand: React.FC<HandProps> = ({ skinMat, isLeft }) => {
  const zSign = isLeft ? 1 : -1;
  const fingerOffsets = [-0.026, -0.009, 0.009, 0.026];
  const fingerLengths = [0.056, 0.064, 0.06, 0.048];

  return (
    <group>
      {/* Wrist */}
      <mesh position={[0, -0.015, 0]} material={skinMat}>
        <cylinderGeometry args={[0.03, 0.033, 0.035, 12]} />
      </mesh>
      {/* Palm (inner palm surface at +X in local space so -PI rot faces -X screen) */}
      <mesh position={[0.004, -0.06, 0]} material={skinMat}>
        <boxGeometry args={[0.03, 0.076, 0.072]} />
      </mesh>
      {/* Four articulated fingers */}
      {fingerOffsets.map((zPos, idx) => (
        <group key={idx} position={[0.004, -0.1, zPos]}>
          <mesh position={[0, -fingerLengths[idx] * 0.5, 0]} material={skinMat}>
            <capsuleGeometry args={[0.009, fingerLengths[idx] * 0.65, 6, 8]} />
          </mesh>
        </group>
      ))}
      {/* Thumb */}
      <group
        position={[0.008, -0.052, zSign * 0.042]}
        rotation={[zSign * 0.4, 0, -0.25]}
      >
        <mesh position={[0, -0.024, 0]} material={skinMat}>
          <capsuleGeometry args={[0.0105, 0.03, 6, 8]} />
        </mesh>
      </group>
    </group>
  );
};

const CharacterRig: React.FC<CharacterRigProps> = ({
  progressRef,
  panelProgressRef,
}) => {
  const { viewport } = useThree();
  const sceneGroupRef = useRef<THREE.Group>(null);
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftHandRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);

  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const leftFootRef = useRef<THREE.Group>(null);
  const rightFootRef = useRef<THREE.Group>(null);

  // Expressive facial feature refs
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const leftEyelidRef = useRef<THREE.Mesh>(null);
  const rightEyelidRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    return {
      skin: new THREE.MeshPhysicalMaterial({
        color: "#E3AF90",
        roughness: 0.56,
        metalness: 0.0,
        sheen: 0.4,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color("#FFD0BA"),
        clearcoat: 0.04,
      }),
      hair: new THREE.MeshPhysicalMaterial({
        color: "#1B1716",
        roughness: 0.68,
        metalness: 0.02,
        sheen: 0.25,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color("#4A3D39"),
      }),
      hoodie: new THREE.MeshPhysicalMaterial({
        color: "#22252D",
        roughness: 0.88,
        metalness: 0.0,
        sheen: 0.48,
        sheenRoughness: 0.85,
        sheenColor: new THREE.Color("#4A5162"),
      }),
      hoodieDark: new THREE.MeshStandardMaterial({
        color: "#191B22",
        roughness: 0.9,
        metalness: 0.0,
      }),
      whiteTee: new THREE.MeshStandardMaterial({
        color: "#F5F5F2",
        roughness: 0.85,
        metalness: 0.0,
      }),
      cargo: new THREE.MeshPhysicalMaterial({
        color: "#DFD3BE",
        roughness: 0.82,
        metalness: 0.0,
        sheen: 0.22,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color("#F3ECE0"),
      }),
      cargoSeam: new THREE.MeshStandardMaterial({
        color: "#CFC1A8",
        roughness: 0.86,
        metalness: 0.0,
      }),
      sneakerWhite: new THREE.MeshStandardMaterial({
        color: "#F7F8FA",
        roughness: 0.42,
        metalness: 0.05,
      }),
      sneakerSole: new THREE.MeshStandardMaterial({
        color: "#EAECEF",
        roughness: 0.65,
        metalness: 0.0,
      }),
      sneakerBlue: new THREE.MeshStandardMaterial({
        color: "#2E6EE6",
        roughness: 0.38,
        metalness: 0.08,
      }),
      sclera: new THREE.MeshStandardMaterial({
        color: "#FAFAFA",
        roughness: 0.2,
        metalness: 0.0,
      }),
      iris: new THREE.MeshStandardMaterial({
        color: "#3B261C",
        roughness: 0.15,
        metalness: 0.05,
      }),
      pupil: new THREE.MeshBasicMaterial({
        color: "#0E0B0A",
      }),
      mouth: new THREE.MeshStandardMaterial({
        color: "#A45B52",
        roughness: 0.55,
        metalness: 0.0,
      }),
    };
  }, []);

  // Responsive scale so the character feels well-proportioned on desktop & mobile
  const responsiveScale = Math.min(1.05, Math.max(0.62, viewport.width / 10.2));
  const groundY = -1.18 * responsiveScale;

  useFrame(() => {
    const t = progressRef.current;
    const panelP = panelProgressRef.current;

    if (
      !sceneGroupRef.current ||
      !rootRef.current ||
      !pelvisRef.current ||
      !torsoRef.current ||
      !headRef.current
    ) {
      return;
    }

    // Hidden at exact top (0%) and after full exit (100%)
    const isVisible = t > 0.002 && t < 0.998;
    sceneGroupRef.current.visible = isVisible;
    if (!isVisible) return;

    // Exact world X of the intro panel's right edge at z = 0
    const panelRightEdgeX = (0.5 - panelP) * viewport.width;

    // Root X places character behind the screen edge so front foot & extended arms fit naturally
    const approachRootX = panelRightEdgeX + 0.62 * responsiveScale;
    const pushRootX = panelRightEdgeX + 0.72 * responsiveScale;

    let posX = approachRootX;
    let torsoLeanZ = 0; // Positive Z leans upper body (+Y) forward toward -X
    let walkPhase = 0;
    let pushBlend = 0; // 0 = standing/approaching, 1 = full pushing pose
    let effort = 0; // [0, 1] drives facial effort & stance weight

    if (t < 0.35) {
      // Stage 1 & 2: Standing/approaching from right, then raising both arms toward screen
      const p = t / 0.35;
      const eased = 1 - Math.pow(1 - p, 2.0);
      const startX = viewport.width * 0.5 + 1.8 * responsiveScale;
      posX = THREE.MathUtils.lerp(startX, approachRootX, eased);
      walkPhase = p * Math.PI * 3;
      torsoLeanZ = THREE.MathUtils.lerp(0.04, 0.18, p);
      pushBlend = smoothstep(0.55, 1.0, p) * 0.75;
      effort = smoothstep(0.7, 1.0, p) * 0.25;
    } else if (t < 0.44) {
      // Stage 3 & 4: Transitions into deep athletic pushing lunge, lowers hips, leans forward
      const p = (t - 0.35) / 0.09;
      const eased = p * p * (3 - 2 * p);
      posX = THREE.MathUtils.lerp(approachRootX, pushRootX, eased);
      torsoLeanZ = THREE.MathUtils.lerp(0.18, 0.52, eased);
      pushBlend = THREE.MathUtils.lerp(0.75, 1.0, eased);
      walkPhase = Math.PI * 3;
      effort = THREE.MathUtils.lerp(0.25, 0.85, eased);
    } else if (t < 0.92) {
      // Stage 5 & 6: Maintains diagonal pushing stance with subtle body-weight transfer
      const p = (t - 0.44) / 0.48;
      posX = pushRootX;
      torsoLeanZ = 0.52 + Math.sin(p * Math.PI) * 0.04;
      pushBlend = 1.0;
      walkPhase = Math.PI * 3;
      effort = 0.82 + Math.sin(p * Math.PI) * 0.18;
    } else {
      // Follow-through off left edge
      const p = (t - 0.92) / 0.08;
      const exitEnd = -viewport.width * 0.5 - 2.0 * responsiveScale;
      posX = THREE.MathUtils.lerp(pushRootX, exitEnd, p * p);
      torsoLeanZ = THREE.MathUtils.lerp(0.52, 0.08, p);
      pushBlend = THREE.MathUtils.lerp(1.0, 0.2, p);
      walkPhase = Math.PI * 3 + p * Math.PI * 1.5;
      effort = THREE.MathUtils.lerp(0.85, 0.1, p);
    }

    // --- Leg Kinematics (Ground-pinned, wide diagonal pushing lunge) ---
    // Negative Z rotates leg forward (-X); positive Z rotates shin backward (+X, natural knee!)
    const walkSwing = Math.sin(walkPhase) * 0.34;

    const leftWalkThigh = -walkSwing;
    const rightWalkThigh = walkSwing;
    const leftWalkShin = Math.max(0, walkSwing) * 0.55 + 0.08;
    const rightWalkShin = Math.max(0, -walkSwing) * 0.55 + 0.08;

    // Deep athletic pushing lunge:
    // Front (left) leg bent forward (ankle at x=-0.264), rear (right) leg extended behind (ankle at x=+0.447)
    // Matched foot drops (0.5488 vs 0.5484) lower hips to 0.5484 and keep both feet flat on groundY
    const leftPushThigh = -0.98;
    const rightPushThigh = 0.60;
    const leftPushShin = 1.08;
    const rightPushShin = 0.17;

    const lThighZ = THREE.MathUtils.lerp(leftWalkThigh, leftPushThigh, pushBlend);
    const rThighZ = THREE.MathUtils.lerp(rightWalkThigh, rightPushThigh, pushBlend);
    const lShinZ = THREE.MathUtils.lerp(leftWalkShin, leftPushShin, pushBlend);
    const rShinZ = THREE.MathUtils.lerp(rightWalkShin, rightPushShin, pushBlend);

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.z = lThighZ;
      rightLegRef.current.rotation.z = rThighZ;
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.z = lShinZ;
      rightShinRef.current.rotation.z = rShinZ;
    }

    // Keep both feet planted flat and firmly grounded on groundY
    if (leftFootRef.current && rightFootRef.current) {
      leftFootRef.current.rotation.z = -(lThighZ + lShinZ);
      rightFootRef.current.rotation.z = -(rThighZ + rShinZ);
    }

    // Compute exact hip height from the supporting legs so feet stay on groundY
    const leftFootDrop =
      THIGH_LEN * Math.cos(lThighZ) + SHIN_LEN * Math.cos(lThighZ + lShinZ);
    const rightFootDrop =
      THIGH_LEN * Math.cos(rThighZ) + SHIN_LEN * Math.cos(rThighZ + rShinZ);
    const hipHeight = Math.min(leftFootDrop, rightFootDrop);

    rootRef.current.position.set(posX, groundY, 0);
    rootRef.current.scale.setScalar(responsiveScale);

    // Pelvis & Torso lean forward (+Z rotates +Y toward -X), forming a diagonal line with rear leg
    const pelvisLeanZ = torsoLeanZ * 0.45;
    const torsoLocalLeanZ = torsoLeanZ * 0.90;
    const torsoBaseX = -0.08 * Math.sin(pelvisLeanZ);
    const torsoBaseY = hipHeight + 0.08 * Math.cos(pelvisLeanZ);

    pelvisRef.current.position.y = hipHeight;
    torsoRef.current.position.set(torsoBaseX, torsoBaseY, 0);
    leftLegRef.current!.position.y = hipHeight - 0.02;
    rightLegRef.current!.position.y = hipHeight - 0.02;

    pelvisRef.current.rotation.z = pelvisLeanZ;
    pelvisRef.current.rotation.y = 0;
    torsoRef.current.rotation.z = torsoLocalLeanZ;
    torsoRef.current.rotation.y = 0;

    // Head stays aligned looking forward toward the screen
    headRef.current.rotation.z = -torsoLocalLeanZ * 0.78;
    headRef.current.rotation.y = 0;

    // --- Arm Kinematics: Exact forward reach & palm contact with screen ---
    // Shoulder world-in-root position:
    const shoulderOffsetY = 0.48;
    const shoulderX = torsoBaseX - shoulderOffsetY * Math.sin(torsoLocalLeanZ);
    const shoulderY =
      torsoBaseY + shoulderOffsetY * Math.cos(torsoLocalLeanZ);

    // Target palm position at the screen's right edge in root-local coordinates
    const screenLocalX = (panelRightEdgeX - posX) / responsiveScale + 0.015;
    const targetPalmY = hipHeight + 0.38;

    const ik = solveArmIK(
      screenLocalX - shoulderX,
      targetPalmY - shoulderY,
      UPPER_ARM_LEN,
      FOREARM_LEN,
      torsoLocalLeanZ
    );

    // Natural walking arm swing (-Z is forward, +Z is backward)
    const walkArmSwing = Math.sin(walkPhase) * 0.32;

    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(
        walkArmSwing,
        ik.shoulderZ,
        pushBlend
      );
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
        -walkArmSwing,
        ik.shoulderZ,
        pushBlend
      );
      // Slight symmetrical inward reach toward center of chest when pushing
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(-0.04, 0.08, pushBlend);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(0.04, -0.08, pushBlend);
    }

    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.z = THREE.MathUtils.lerp(
        -0.25,
        ik.elbowZ,
        pushBlend
      );
      rightForearmRef.current.rotation.z = THREE.MathUtils.lerp(
        -0.25,
        ik.elbowZ,
        pushBlend
      );
    }

    // Rotate hands so fingers point UP (+Y) and palms press flat against the screen (-X)
    if (leftHandRef.current && rightHandRef.current) {
      const leftForearmWorld =
        torsoLocalLeanZ +
        (leftArmRef.current?.rotation.z ?? 0) +
        (leftForearmRef.current?.rotation.z ?? 0);
      const rightForearmWorld =
        torsoLocalLeanZ +
        (rightArmRef.current?.rotation.z ?? 0) +
        (rightForearmRef.current?.rotation.z ?? 0);

      leftHandRef.current.rotation.z = THREE.MathUtils.lerp(
        0,
        -Math.PI - leftForearmWorld,
        pushBlend
      );
      rightHandRef.current.rotation.z = THREE.MathUtils.lerp(
        0,
        -Math.PI - rightForearmWorld,
        pushBlend
      );
    }

    // --- Facial Expressions of Physical Effort ---
    if (leftBrowRef.current && rightBrowRef.current) {
      leftBrowRef.current.position.y = THREE.MathUtils.lerp(0.225, 0.21, effort);
      rightBrowRef.current.position.y = THREE.MathUtils.lerp(0.225, 0.21, effort);
      leftBrowRef.current.rotation.x = -effort * 0.26;
      rightBrowRef.current.rotation.x = effort * 0.26;
    }

    if (leftEyelidRef.current && rightEyelidRef.current) {
      const squintScale = THREE.MathUtils.lerp(0.3, 1.0, effort);
      leftEyelidRef.current.scale.y = squintScale;
      rightEyelidRef.current.scale.y = squintScale;
    }

    if (mouthRef.current) {
      mouthRef.current.scale.set(
        1,
        THREE.MathUtils.lerp(0.85, 1.3, effort),
        THREE.MathUtils.lerp(1.0, 1.2, effort)
      );
      mouthRef.current.position.y = THREE.MathUtils.lerp(0.088, 0.084, effort);
    }
  });

  return (
    <group ref={sceneGroupRef} visible={false}>
      {/* Human 3D Character Root (facing -X, toward the opening screen) */}
      <group ref={rootRef}>
        {/* Pelvis / Cream Cargo Waist */}
        <group ref={pelvisRef} position={[0, 0.71, 0]}>
          <mesh position={[0, 0.02, 0]} material={materials.cargo}>
            <capsuleGeometry args={[0.135, 0.09, 10, 18]} />
          </mesh>
          {/* White T-shirt hem peeking out under hoodie */}
          <mesh position={[0, 0.105, 0]} material={materials.whiteTee}>
            <cylinderGeometry args={[0.168, 0.172, 0.05, 20]} />
          </mesh>
        </group>

        {/* Torso Group (Dark Hoodie over White T-Shirt) */}
        <group ref={torsoRef} position={[0, 0.79, 0]}>
          {/* Ribbed Hoodie Waistband */}
          <mesh position={[0, 0.04, 0]} material={materials.hoodieDark}>
            <cylinderGeometry args={[0.176, 0.17, 0.08, 22]} />
          </mesh>

          {/* Main Hoodie Torso */}
          <mesh
            position={[0, 0.28, 0]}
            scale={[0.92, 1, 1.16]}
            material={materials.hoodie}
          >
            <capsuleGeometry args={[0.185, 0.26, 12, 22]} />
          </mesh>

          {/* Subtle Chest & Shoulder Volume */}
          <mesh
            position={[-0.02, 0.39, 0]}
            scale={[0.85, 0.75, 1.24]}
            material={materials.hoodie}
          >
            <sphereGeometry args={[0.185, 18, 16]} />
          </mesh>

          {/* Front Kangaroo Pocket */}
          <mesh
            position={[-0.145, 0.14, 0]}
            rotation={[0, 0, -0.08]}
            material={materials.hoodieDark}
          >
            <boxGeometry args={[0.05, 0.14, 0.22]} />
          </mesh>

          {/* Hoodie Drawstrings */}
          <mesh
            position={[-0.165, 0.39, 0.045]}
            rotation={[0, 0, 0.18]}
            material={materials.whiteTee}
          >
            <cylinderGeometry args={[0.006, 0.006, 0.14, 8]} />
          </mesh>
          <mesh
            position={[-0.165, 0.39, -0.045]}
            rotation={[0, 0, 0.18]}
            material={materials.whiteTee}
          >
            <cylinderGeometry args={[0.006, 0.006, 0.14, 8]} />
          </mesh>

          {/* Draped Hood Collar & Back Hood Pouch */}
          <mesh
            position={[0.02, 0.52, 0]}
            rotation={[Math.PI / 2, 0.2, 0]}
            material={materials.hoodieDark}
          >
            <torusGeometry args={[0.105, 0.042, 12, 24]} />
          </mesh>
          <mesh
            position={[0.12, 0.47, 0]}
            rotation={[0, 0, -0.35]}
            material={materials.hoodie}
          >
            <capsuleGeometry args={[0.075, 0.11, 10, 16]} />
          </mesh>

          {/* White T-Shirt Collar Visible at Neckline */}
          <mesh
            position={[-0.015, 0.535, 0]}
            rotation={[Math.PI / 2, 0.1, 0]}
            material={materials.whiteTee}
          >
            <torusGeometry args={[0.072, 0.016, 10, 20]} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.57, 0]} material={materials.skin}>
            <cylinderGeometry args={[0.058, 0.068, 0.11, 16]} />
          </mesh>

          {/* Head & Expressive Face */}
          <group ref={headRef} position={[0, 0.64, 0]}>
            {/* Cranium */}
            <mesh
              position={[0.005, 0.19, 0]}
              scale={[1.02, 1.08, 0.92]}
              material={materials.skin}
            >
              <sphereGeometry args={[0.148, 24, 24]} />
            </mesh>
            {/* Lower Jaw / Chin */}
            <mesh
              position={[-0.022, 0.11, 0]}
              scale={[1.0, 0.9, 0.82]}
              material={materials.skin}
            >
              <sphereGeometry args={[0.115, 20, 18]} />
            </mesh>

            {/* Ears */}
            <mesh
              position={[0.02, 0.175, 0.138]}
              scale={[0.7, 1.1, 0.45]}
              material={materials.skin}
            >
              <sphereGeometry args={[0.032, 12, 12]} />
            </mesh>
            <mesh
              position={[0.02, 0.175, -0.138]}
              scale={[0.7, 1.1, 0.45]}
              material={materials.skin}
            >
              <sphereGeometry args={[0.032, 12, 12]} />
            </mesh>

            {/* Sculpted Nose */}
            <mesh
              position={[-0.145, 0.165, 0]}
              rotation={[0, 0, -0.32]}
              material={materials.skin}
            >
              <capsuleGeometry args={[0.018, 0.032, 8, 12]} />
            </mesh>

            {/* Left Eye */}
            <group position={[-0.125, 0.19, 0.052]}>
              <mesh material={materials.sclera}>
                <sphereGeometry args={[0.024, 14, 14]} />
              </mesh>
              <mesh position={[-0.016, 0, 0]} material={materials.iris}>
                <sphereGeometry args={[0.014, 12, 12]} />
              </mesh>
              <mesh position={[-0.022, 0, 0]} material={materials.pupil}>
                <sphereGeometry args={[0.007, 10, 10]} />
              </mesh>
              <mesh
                position={[-0.025, 0.005, 0.004]}
                material={materials.sclera}
              >
                <sphereGeometry args={[0.003, 6, 6]} />
              </mesh>
              <mesh
                ref={leftEyelidRef}
                position={[-0.008, 0.016, 0]}
                material={materials.skin}
              >
                <boxGeometry args={[0.026, 0.016, 0.044]} />
              </mesh>
            </group>

            {/* Right Eye */}
            <group position={[-0.125, 0.19, -0.052]}>
              <mesh material={materials.sclera}>
                <sphereGeometry args={[0.024, 14, 14]} />
              </mesh>
              <mesh position={[-0.016, 0, 0]} material={materials.iris}>
                <sphereGeometry args={[0.014, 12, 12]} />
              </mesh>
              <mesh position={[-0.022, 0, 0]} material={materials.pupil}>
                <sphereGeometry args={[0.007, 10, 10]} />
              </mesh>
              <mesh
                position={[-0.025, 0.005, 0.004]}
                material={materials.sclera}
              >
                <sphereGeometry args={[0.003, 6, 6]} />
              </mesh>
              <mesh
                ref={rightEyelidRef}
                position={[-0.008, 0.016, 0]}
                material={materials.skin}
              >
                <boxGeometry args={[0.026, 0.016, 0.044]} />
              </mesh>
            </group>

            {/* Expressive Eyebrows */}
            <mesh
              ref={leftBrowRef}
              position={[-0.132, 0.225, 0.052]}
              material={materials.hair}
            >
              <boxGeometry args={[0.018, 0.012, 0.048]} />
            </mesh>
            <mesh
              ref={rightBrowRef}
              position={[-0.132, 0.225, -0.052]}
              material={materials.hair}
            >
              <boxGeometry args={[0.018, 0.012, 0.048]} />
            </mesh>

            {/* Expressive Mouth */}
            <mesh
              ref={mouthRef}
              position={[-0.126, 0.088, 0]}
              material={materials.mouth}
            >
              <capsuleGeometry args={[0.008, 0.042, 6, 10]} />
            </mesh>

            {/* Thick, Slightly Messy Dark Hair */}
            <group>
              <mesh
                position={[0.025, 0.235, 0]}
                scale={[1.08, 1.02, 1.02]}
                material={materials.hair}
              >
                <sphereGeometry args={[0.148, 22, 20]} />
              </mesh>
              <mesh
                position={[0.085, 0.17, 0]}
                rotation={[0, 0, 0.2]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.088, 0.09, 10, 16]} />
              </mesh>
              <mesh
                position={[-0.075, 0.315, 0.02]}
                rotation={[0.15, 0, -0.7]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.046, 0.11, 8, 14]} />
              </mesh>
              <mesh
                position={[-0.095, 0.29, -0.045]}
                rotation={[-0.25, 0, -0.95]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.04, 0.095, 8, 14]} />
              </mesh>
              <mesh
                position={[-0.115, 0.27, 0.055]}
                rotation={[0.3, 0, -1.05]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.036, 0.085, 8, 14]} />
              </mesh>
              <mesh
                position={[-0.01, 0.345, -0.035]}
                rotation={[-0.2, 0, -0.35]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.048, 0.1, 8, 14]} />
              </mesh>
              <mesh
                position={[0.04, 0.33, 0.065]}
                rotation={[0.35, 0, 0.2]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.044, 0.09, 8, 14]} />
              </mesh>
              <mesh
                position={[-0.015, 0.205, 0.125]}
                rotation={[0, 0, 0.1]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.024, 0.065, 6, 10]} />
              </mesh>
              <mesh
                position={[-0.015, 0.205, -0.125]}
                rotation={[0, 0, 0.1]}
                material={materials.hair}
              >
                <capsuleGeometry args={[0.024, 0.065, 6, 10]} />
              </mesh>
            </group>
          </group>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[0, 0.48, 0.215]}>
            <mesh position={[0, -0.01, 0]} material={materials.hoodie}>
              <sphereGeometry args={[0.072, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={materials.hoodie}>
              <capsuleGeometry args={[0.062, 0.19, 10, 14]} />
            </mesh>
            <group ref={leftForearmRef} position={[0, -UPPER_ARM_LEN, 0]}>
              <mesh position={[0, -0.125, 0]} material={materials.hoodie}>
                <capsuleGeometry args={[0.054, 0.17, 10, 14]} />
              </mesh>
              <mesh position={[0, -0.245, 0]} material={materials.hoodieDark}>
                <cylinderGeometry args={[0.044, 0.04, 0.045, 14]} />
              </mesh>
              <group ref={leftHandRef} position={[0, -FOREARM_LEN, 0]}>
                <ArticulatedHand skinMat={materials.skin} isLeft={true} />
              </group>
            </group>
          </group>

          {/* Right Arm */}
          <group ref={rightArmRef} position={[0, 0.48, -0.215]}>
            <mesh position={[0, -0.01, 0]} material={materials.hoodie}>
              <sphereGeometry args={[0.072, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={materials.hoodie}>
              <capsuleGeometry args={[0.062, 0.19, 10, 14]} />
            </mesh>
            <group ref={rightForearmRef} position={[0, -UPPER_ARM_LEN, 0]}>
              <mesh position={[0, -0.125, 0]} material={materials.hoodie}>
                <capsuleGeometry args={[0.054, 0.17, 10, 14]} />
              </mesh>
              <mesh position={[0, -0.245, 0]} material={materials.hoodieDark}>
                <cylinderGeometry args={[0.044, 0.04, 0.045, 14]} />
              </mesh>
              <group ref={rightHandRef} position={[0, -FOREARM_LEN, 0]}>
                <ArticulatedHand skinMat={materials.skin} isLeft={false} />
              </group>
            </group>
          </group>
        </group>

        {/* Left Leg (Cream Cargo Trousers + White/Blue Sneaker) */}
        <group ref={leftLegRef} position={[0, 0.69, 0.1]}>
          <mesh position={[0, -0.18, 0]} material={materials.cargo}>
            <capsuleGeometry args={[0.088, 0.22, 10, 16]} />
          </mesh>
          <mesh position={[-0.005, -0.2, 0.088]} material={materials.cargoSeam}>
            <boxGeometry args={[0.095, 0.125, 0.028]} />
          </mesh>
          <mesh position={[-0.005, -0.145, 0.094]} material={materials.cargo}>
            <boxGeometry args={[0.098, 0.032, 0.026]} />
          </mesh>
          <group ref={leftShinRef} position={[0, -THIGH_LEN, 0]}>
            <mesh position={[0, -0.16, 0]} material={materials.cargo}>
              <capsuleGeometry args={[0.072, 0.22, 10, 16]} />
            </mesh>
            <mesh position={[0, -0.3, 0]} material={materials.cargoSeam}>
              <cylinderGeometry args={[0.068, 0.064, 0.04, 14]} />
            </mesh>
            <group ref={leftFootRef} position={[0, -SHIN_LEN, 0]}>
              <Sneaker
                whiteMat={materials.sneakerWhite}
                soleMat={materials.sneakerSole}
                blueAccentMat={materials.sneakerBlue}
                laceMat={materials.whiteTee}
              />
            </group>
          </group>
        </group>

        {/* Right Leg (Cream Cargo Trousers + White/Blue Sneaker) */}
        <group ref={rightLegRef} position={[0, 0.69, -0.1]}>
          <mesh position={[0, -0.18, 0]} material={materials.cargo}>
            <capsuleGeometry args={[0.088, 0.22, 10, 16]} />
          </mesh>
          <mesh position={[-0.005, -0.2, -0.088]} material={materials.cargoSeam}>
            <boxGeometry args={[0.095, 0.125, 0.028]} />
          </mesh>
          <mesh position={[-0.005, -0.145, -0.094]} material={materials.cargo}>
            <boxGeometry args={[0.098, 0.032, 0.026]} />
          </mesh>
          <group ref={rightShinRef} position={[0, -THIGH_LEN, 0]}>
            <mesh position={[0, -0.16, 0]} material={materials.cargo}>
              <capsuleGeometry args={[0.072, 0.22, 10, 16]} />
            </mesh>
            <mesh position={[0, -0.3, 0]} material={materials.cargoSeam}>
              <cylinderGeometry args={[0.068, 0.064, 0.04, 14]} />
            </mesh>
            <group ref={rightFootRef} position={[0, -SHIN_LEN, 0]}>
              <Sneaker
                whiteMat={materials.sneakerWhite}
                soleMat={materials.sneakerSole}
                blueAccentMat={materials.sneakerBlue}
                laceMat={materials.whiteTee}
              />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

interface PushCharacter3DProps {
  active: boolean;
  progressRef: React.MutableRefObject<number>;
  panelProgressRef: React.MutableRefObject<number>;
}

export const PushCharacter3D: React.FC<PushCharacter3DProps> = ({
  active,
  progressRef,
  panelProgressRef,
}) => {
  if (!active) return null;

  return (
    <div
      className="fixed inset-0 w-screen h-screen pointer-events-none z-[120]"
      aria-hidden="true"
    >
      <Canvas
        // R3F sets pointer-events: auto on its own wrapper, which would block the whole page
        style={{ pointerEvents: "none" }}
        dpr={[1, 2]}
        camera={{ position: [0, 0.25, 8], fov: 40 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <hemisphereLight args={["#ffffff", "#d4d4d8", 1.0]} />
        <directionalLight position={[4, 7, 6]} intensity={1.75} color="#fff7ed" />
        <directionalLight position={[-5, 3, 4]} intensity={0.95} color="#e0f2fe" />
        <directionalLight position={[0, 4, -6]} intensity={0.7} color="#ffffff" />
        <CharacterRig
          progressRef={progressRef}
          panelProgressRef={panelProgressRef}
        />
      </Canvas>
    </div>
  );
};

export default PushCharacter3D;

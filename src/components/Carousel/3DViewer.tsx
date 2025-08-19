import {Canvas, useFrame, useThree} from '@react-three/fiber';
import {Environment, Html, OrbitControls, useGLTF} from '@react-three/drei';
import {Suspense, useEffect, useRef} from "react";
import * as THREE from "three";
import {CameraHelper, Group, Mesh, MeshStandardMaterial, Object3DEventMap} from "three";
import {useScene} from "./3DSceneContext";
import {ThreeDState, useAppContext} from "../App/App";
import {CircularProgress, Paper, Typography} from "@mui/material";

function MovingLight() {
    const { camera, scene } = useThree()
    const lightRef = useRef<THREE.DirectionalLight>(null)

    useFrame(() => {
        if (!lightRef.current) return
        // Move the light to the camera’s position
        lightRef.current.position.copy(camera.position)

        // Make the light look where the camera looks
        // We set the light’s target to a point in front of the camera
        const dir = new THREE.Vector3()
        camera.getWorldDirection(dir)
        const targetPos = camera.position.clone().add(dir.multiplyScalar(10))
        scene.add(lightRef.current.target);
        lightRef.current.target.position.copy(targetPos)
        // Important: If you move the target, you need to re-add it to the scene graph
        // so the directional light knows where it is:
        lightRef.current.target.updateMatrixWorld()
        lightRef.current.position.copy(camera.position).add(new THREE.Vector3(0, 2, 0))

    })

    return (
        // <><directionalLight position={[20, 50, 20]} intensity={7} castShadow />
        //     <ambientLight intensity={1} />
        // </>
        <directionalLight
            ref={lightRef}
            intensity={2}
            castShadow
            // Optionally tweak color, shadow settings, etc.
        />
    )
}
function needsIsolatedMaterials (modelKey?: string) {
    if (!modelKey) return false;
    const affectedModels = ['elegancy', 'flat', 'light'];
    return affectedModels.includes(modelKey.toLowerCase());
}

function apply3DState(scene: Group<Object3DEventMap>, state: ThreeDState, modelKey?: string) {
    scene.traverse((child) => {
        // Apply colors to groups
        Object.entries(state.colors.groups).forEach(([color, groupNames]) => {
            if (groupNames.includes(child.name)) {
                child.traverse(meshChild => {
                    if (meshChild instanceof Mesh && meshChild.material) {
                        (meshChild.material as MeshStandardMaterial).color.set(color);
                    }
                });
            }
        });

        // Apply colors to meshes
        if (child instanceof Mesh && child.material) {
            Object.entries(state.colors.meshes).forEach(([color, meshNames]) => {
                if (meshNames.includes(child.name)) {
                    if (needsIsolatedMaterials(modelKey)) {
                        child.material = child.material.clone(); // <- clone to avoid global change
                    }
                    (child.material as MeshStandardMaterial).color.set(color);
                }
            });
        }

        // Handle visibility
        const isDisabledGroup = state.disabled.groups.includes(child.name);
        const isEnabledGroup = state.enabled.groups.includes(child.name);

        if (isDisabledGroup) child.visible = false;
        if (isEnabledGroup) child.visible = true;

        if (child instanceof Mesh) {
            child.visible = !state.disabled.meshes.includes(child.name);
            if (state.enabled.meshes.includes(child.name)) {
                child.visible = true;
            }
        }
    });
}

export function PergolaModel({ url }: { url: string }) {
    // url="https://github.com/KhronosGroup/glTF-Sample-Models/raw/refs/heads/main/1.0/BarramundiFish/glTF-Binary/BarramundiFish.glb";
    const { scene } = useGLTF(url);
    const { config } = useAppContext();
    const modelKey = config?.model;
    // const [hoveredMesh, setHoveredMesh] = useState<THREE.Object3D | null>(null);

    const { setScene } = useScene();
    const { camera } = useThree(); // Get camera from three.js context
    const { setThreeDState, threeDState, selectedModelBroad } = useAppContext(); // Make sure to import useAppContext
    //rename primitives
 console.log(scene);
    useEffect(() => {
        if (!needsIsolatedMaterials(modelKey)) return;

        scene.traverse((node) => {
            if (node instanceof Mesh && node.material) {
                // Clone the material now, early, for all meshes
                node.material = node.material.clone();
            }
        });
    }, [scene, modelKey]);

    useEffect(() => {
        scene.traverse((node) => {
            if (node.type === 'Group' && node.children.length > 0) {
                node.children.forEach((child, index) => {
                    if (child instanceof THREE.Mesh) {
                        let exclude = Object.values(selectedModelBroad).some(submodel =>
                            submodel.settings.defaultColorOptions.some(opt =>
                                opt.meshNames.includes(child.name)
                            )
                        );
                        if (!exclude) {
                            child.name = `${node.name}_primitive${index}`;
                        }
                    }
                    if(child.name==='langines'){
                        console.log(child);
                    }
                });
            }
        });
    }, [scene, selectedModelBroad]);
    // console.log(threeDState);
    // useEffect(() => {
    //     useGLTF.preload(url);
    // }, [url]);
    useEffect(() => {
        setScene(scene);
        apply3DState(scene, threeDState, config?.model);

        // Ensure we are working with a PerspectiveCamera
        const perspectiveCamera = camera as THREE.PerspectiveCamera;

        // Calculate the bounding box
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Determine an appropriate distance for the camera
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = perspectiveCamera.fov * (Math.PI / 180);
        let distance = maxDim / (2 * Math.tan(fov / 2));
        distance *= 1.5; // Adjust multiplier to get a better view

        // Set camera position
        const dir = new THREE.Vector3().subVectors(camera.position, center).normalize();
        camera.position.copy(center).add(dir.multiplyScalar(distance));
        camera.lookAt(center);
        // return () => {
        //     setThreeDState({
        //         colors: { meshes: {}, groups: {} },
        //         disabled: { meshes: [], groups: [] },
        //         enabled: { meshes: [], groups: [] }
        //     });
        // };
    }, [scene, setScene]);

    useEffect(() => {
        apply3DState(scene, threeDState, config?.model);
    }, [threeDState]);
    useEffect(() => {
        const light = scene.getObjectByName("MainLight") as THREE.DirectionalLight;
        if (light) {
            const helper = new CameraHelper(light.shadow.camera);
            scene.add(helper);
        }
    }, [scene]);

    // useFrame(({ mouse, camera, scene }) => {
    //     const raycaster = new THREE.Raycaster();
    //     raycaster.setFromCamera(mouse, camera);
    //     const intersects = raycaster.intersectObjects(scene.children, true);
    //
    //     const firstMesh = intersects.find(obj => obj.object instanceof Mesh);
    //     setHoveredMesh(firstMesh?.object || null);
    // });



    return   <primitive object={scene} />;
    // <>
    //
    //     {hoveredMesh && (
    //         <Html position={hoveredMesh.getWorldPosition(new THREE.Vector3())} center>
    //             <div style={{
    //                 padding: '4px 8px',
    //                 background: 'white',
    //                 border: '1px solid #ccc',
    //                 borderRadius: '4px',
    //                 fontSize: '0.75rem',
    //                 whiteSpace: 'nowrap'
    //             }}>
    //                 {hoveredMesh.name}
    //             </div>
    //         </Html>
    //     )}
    // </>;
}
export function PergolaViewer({ url }: { url: string }) {
    // const { zoom, ambientIntensity, directionalIntensity } = useControls({
    //     zoom: { value: 1, min: 0.1, max: 5 },
    //     ambientIntensity: { value: 0.3, min: 0, max: 2 },
    //     directionalIntensity: { value: 2.5, min: 0, max: 5 },
    // });
    function HtmlLoader() {
        return (
            <Html center>
                <Paper
                    elevation={4}
                    sx={{
                        p: 3,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        borderRadius: 2,
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    }}
                >
                    <CircularProgress size={40} thickness={4} />
                    <Typography variant="subtitle1" sx={{ mt: 2, color: 'text.primary' }}>
                        Loading pergola model...
                    </Typography>
                </Paper>
            </Html>
        );

    }
    return (
        <Canvas
            shadows
            camera={{fov: 75, near: 0.1, far: 1000, position: [50, 50, 50]}}
            style={{width: '100%', height: '80%'}}
            gl={(defaultProps) => {
                const renderer = new THREE.WebGLRenderer({
                    ...defaultProps, // includes canvas, antialias, etc.
                });
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 0.8;
                renderer.outputColorSpace = THREE.SRGBColorSpace;
                return renderer;
            }}
        >
            {/* Lighting */}
            {/*<ambientLight intensity={.5}/>*/}
            {/*<directionalLight*/}
            {/*    position={[500, 500, 500]}*/}
            {/*    intensity={1}*/}
            {/*    castShadow*/}
            {/*    shadow-mapSize-width={2048}*/}
            {/*    shadow-mapSize-height={2048}*/}
            {/*/>*/}
            <color attach="background" args={['#e0e0e0']}/>
            <hemisphereLight intensity={.5}/>
            <MovingLight />

            {/*<directionalLight*/}
            {/*    position={[500, 500, 500]}*/}
            {/*    intensity={1}*/}
            {/*    shadow-bias={-0.001}*/}
            {/*    castShadow*/}
            {/*    shadow-mapSize-width={2048}*/}
            {/*    shadow-mapSize-height={2048}*/}
            {/*    shadow-camera-near={0.5}*/}
            {/*    shadow-camera-far={1000}*/}
            {/*    shadow-camera-left={-200}*/}
            {/*    shadow-camera-right={200}*/}
            {/*    shadow-camera-top={200}*/}
            {/*    shadow-camera-bottom={-200}*/}
            {/*/>*/}


            {/* Environment */}
            <Environment preset="city" environmentIntensity={0.2} />
            {/* Model */}

            <Suspense fallback={<HtmlLoader />}>
                <PergolaModel url={url} />
            </Suspense>
            {/*<PergolaModel url={url}/>*/}

            {/* Controls */}
            <OrbitControls
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
            />
        </Canvas>
    );
}

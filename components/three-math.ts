import * as THREE from "three";
export const CAM_Z = 10;
export const FOV = 35;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** Half the visible height / width at depth z, for a camera resting at CAM_Z. */
export const halfH = (z: number) => TAN * (CAM_Z - z);
export const halfW = (z: number, aspect: number) => halfH(z) * aspect;

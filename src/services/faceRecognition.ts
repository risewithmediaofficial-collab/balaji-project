import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';

let modelsLoaded = false;

export async function loadModels() {
  if (modelsLoaded) return;
  
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL)
  ]);
  
  modelsLoaded = true;
  console.log("Face Recognition Models Loaded");
}

export async function getFaceEmbeddings(imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) {
  await loadModels();
  
  const detection = await faceapi.detectSingleFace(
    imageElement, 
    new faceapi.TinyFaceDetectorOptions()
  ).withFaceLandmarks().withFaceDescriptor();

  if (!detection) return null;
  
  // Serialize Float32Array to number array for Firestore
  return Array.from(detection.descriptor);
}

export async function matchFace(descriptor: number[], studentDescriptors: number[][]) {
  const labeledDescriptors = studentDescriptors.map(d => new Float32Array(d));
  if (labeledDescriptors.length === 0) return null;

  const faceMatcher = new faceapi.FaceMatcher(
    labeledDescriptors.map((d, i) => new faceapi.LabeledFaceDescriptors(`student-${i}`, [d])),
    0.6 // distance threshold
  );

  const bestMatch = faceMatcher.findBestMatch(new Float32Array(descriptor));
  return bestMatch;
}

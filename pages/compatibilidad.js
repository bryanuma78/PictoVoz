export function detenerVoz() {
  window.speechSynthesis?.cancel();
}

export function reproducirVoz(texto) {
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
  const mensaje = new window.SpeechSynthesisUtterance(texto);
  mensaje.lang = "es-EC";
  window.speechSynthesis.speak(mensaje);
}

export async function iniciarCamaraFacial(video, alDetectar, alFallar) {
  let camara;
  let fallo = false;

  function desactivar(error) {
    if (fallo) return;
    fallo = true;
    Promise.resolve().then(() => camara?.stop()).catch(() => {});
    alFallar(error);
  }

  try {
    if (!navigator.mediaDevices?.getUserMedia || typeof window.FaceMesh !== "function" ||
        typeof window.Camera !== "function") {
      throw new Error("Cámara o seguimiento facial sin soporte");
    }

    const faceMesh = new window.FaceMesh({
      locateFile: archivo => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${archivo}`
    });
    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6
    });
    faceMesh.onResults(alDetectar);

    camara = new window.Camera(video, {
      async onFrame() {
        if (fallo) return;
        try {
          await faceMesh.send({ image: video });
        } catch (error) {
          desactivar(error);
        }
      },
      width: 640,
      height: 480
    });
    await camara.start();
  } catch (error) {
    desactivar(error);
  }
}

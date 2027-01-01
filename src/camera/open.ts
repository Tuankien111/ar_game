export function camera(video: HTMLVideoElement, error: (s: string) => void) {
  let generation = 0,
    stream: MediaStream | undefined;
  function stop() {
    generation++;
    stream?.getTracks().forEach((t) => t.stop());
    stream = undefined;
    video.srcObject = null;
  }
  async function start() {
    stop();
    const id = generation;
    if (!isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      error("Hãy mở trang HTTPS bằng Chrome hoặc Safari để dùng camera.");
      return;
    }
    try {
      const source = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: { ideal: "environment" },
        },
      });
      if (id !== generation || document.hidden) {
        source.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = source;
      const track = source.getVideoTracks()[0];
      track.onended = () => {
        if (id === generation) error("Camera đã ngắt kết nối.");
      };
      if (track.readyState === "ended") {
        track.onended(new Event("ended"));
        return;
      }
      video.srcObject = source;
      await video.play();
      return id === generation;
    } catch (e) {
      if (id !== generation) return;
      const messages: Record<string, string> = {
        NotAllowedError:
          "Quyền camera bị từ chối. Hãy cấp quyền trong cài đặt trang.",
        NotFoundError: "Không tìm thấy camera.",
        NotReadableError:
          "Camera đang bận. Hãy đóng ứng dụng đang dùng camera.",
      };
      error(
        messages[(e as Error).name] ??
          "Không mở được camera. Hãy thử Chrome hoặc Safari.",
      );
    }
  }
  return { start, stop };
}

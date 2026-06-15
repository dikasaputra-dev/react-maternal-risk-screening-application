type DownloadTextFileOptions = {
  fileName: string;
  content: string;
  mimeType: string;
};

export function downloadTextFile({
  fileName,
  content,
  mimeType,
}: DownloadTextFileOptions) {
  const blob = new Blob([content], {
    type: mimeType,
  });

  const objectUrl = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.style.display = "none";

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 0);
}

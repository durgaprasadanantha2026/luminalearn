export async function extractText(file: File): Promise<string> {
  const name = file.name.toLowerCase()
  try {
    if (name.endsWith('.pdf')) {
      const pdfjsLib: any = await import('pdfjs-dist')
      const workerMod: any = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
      const workerSrc = workerMod.default ?? workerMod
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc
      const buf = await file.arrayBuffer()
      const doc = await pdfjsLib.getDocument({ data: buf }).promise
      let text = ''
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i)
        const content = await page.getTextContent()
        text += content.items.map((it: any) => (it && it.str) || '').join(' ') + '\n'
      }
      return text.trim()
    }
    if (name.endsWith('.docx')) {
      const mammothMod: any = await import('mammoth')
      const mammoth = mammothMod.default ?? mammothMod
      const buf = await file.arrayBuffer()
      const result = await mammoth.extractRawText({ arrayBuffer: buf })
      return (result.value || '').trim()
    }
    // Text-like formats (txt, md, rtf, csv, ...): read as UTF-8.
    return (await file.text()).trim()
  } catch {
    try { return (await file.text()).trim() } catch { return '' }
  }
}
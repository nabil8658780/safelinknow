export type PdfSeoToolId =
  | 'hub'
  | 'compress'
  | 'merge'
  | 'split'
  | 'jpg-to-pdf'
  | 'pdf-to-jpg'
  | 'protect'
  | 'unlock';

export interface PdfToolFaq {
  question: string;
  answer: string;
}

export interface PdfToolStep {
  title: string;
  desc: string;
}

export interface PdfToolSeoData {
  id: PdfSeoToolId;
  name: string;
  shortTitle: string;
  path: string;
  summary: string;
  stepsTitle: string;
  steps: PdfToolStep[];
  faqs: PdfToolFaq[];
}

export const PDF_TOOLS_SEO_DIRECTORY: {
  id: PdfSeoToolId;
  title: string;
  path: string;
  tagline: string;
}[] = [
  {
    id: 'compress',
    title: 'Compress PDF',
    path: '/pdf-converter/compress',
    tagline: 'Shrink PDF file size online without losing clarity',
  },
  {
    id: 'merge',
    title: 'Merge PDF',
    path: '/pdf-converter/merge',
    tagline: 'Combine multiple PDF documents in any custom order',
  },
  {
    id: 'split',
    title: 'Split PDF',
    path: '/pdf-converter/split',
    tagline: 'Preview and extract selected PDF pages or ZIP',
  },
  {
    id: 'jpg-to-pdf',
    title: 'JPG to PDF',
    path: '/pdf-converter/jpg-to-pdf',
    tagline: 'Convert JPG & PNG images into a clean A4 PDF',
  },
  {
    id: 'pdf-to-jpg',
    title: 'PDF to JPG',
    path: '/pdf-converter/pdf-to-jpg',
    tagline: 'Export PDF pages into sharp 72-300 DPI JPG images',
  },
  {
    id: 'protect',
    title: 'Protect PDF',
    path: '/pdf-converter/protect',
    tagline: 'Lock PDF files with AES-256 password encryption',
  },
  {
    id: 'unlock',
    title: 'Unlock PDF',
    path: '/pdf-converter/unlock',
    tagline: 'Remove password protection from authorized PDFs',
  },
];

export const PDF_SEO_CONTENT: Record<PdfSeoToolId, PdfToolSeoData> = {
  hub: {
    id: 'hub',
    name: 'SafeLinkNow Free Online PDF Converter & Toolkit',
    shortTitle: 'PDF Converter',
    path: '/pdf-converter',
    summary:
      'SafeLinkNow PDF Converter offers 7 fast, free online document tools including Compress PDF, Merge PDF, Split PDF, JPG to PDF, PDF to JPG, Protect PDF, and Unlock PDF—with zero signup and automatic 15-minute file deletion.',
    stepsTitle: 'How to Use SafeLinkNow Online PDF Converter',
    steps: [
      {
        title: 'Choose a PDF Tool',
        desc: 'Pick Compress, Merge, Split, JPG to PDF, PDF to JPG, Protect, or Unlock from the toolkit above.',
      },
      {
        title: 'Upload & Configure',
        desc: 'Drag and drop your PDF or image files (JPG/PNG) and pick quality, DPI, or page options.',
      },
      {
        title: 'Download & Auto-Purge',
        desc: 'Download your processed file immediately; temporary server files are deleted automatically within 15 minutes.',
      },
    ],
    faqs: [
      {
        question: 'Is SafeLinkNow PDF Converter completely free to use?',
        answer:
          'Yes. All 7 PDF tools—Compress, Merge, Split, JPG to PDF, PDF to JPG, Protect, and Unlock—are 100% free with no watermarks or registration required.',
      },
      {
        question: 'Are my uploaded PDF documents private and safe?',
        answer:
          'Yes. Files travel over HTTPS encryption, are never stored permanently or indexed, and are automatically deleted within 15 minutes after processing.',
      },
      {
        question: 'Can I use SafeLinkNow PDF tools in Bengali and English?',
        answer:
          'Yes. Click the বাংলা / EN language toggle in the top header at any time to switch the entire PDF Converter interface between English and Bengali.',
      },
      {
        question: 'Does SafeLinkNow also include a Facebook-safe URL Shortener?',
        answer:
          'Yes. You can switch back to the main SafeLinkNow URL Shortener anytime from the header menu or footer links to create protected share links.',
      },
    ],
  },
  compress: {
    id: 'compress',
    name: 'Compress PDF Online Free',
    shortTitle: 'Compress PDF',
    path: '/pdf-converter/compress',
    summary:
      'Reduce PDF file size quickly for email attachments, job portals, university applications, and fast web uploads using Extreme (~72 DPI), Recommended (~150 DPI), or Low (~300 DPI) compression.',
    stepsTitle: 'How to Compress a PDF Online',
    steps: [
      {
        title: 'Upload Your PDF',
        desc: 'Select or drag and drop the PDF file you want to make smaller into the upload box.',
      },
      {
        title: 'Pick Compression Level',
        desc: 'Choose Extreme for smallest file size, Recommended for balanced quality, or Low for print-grade clarity.',
      },
      {
        title: 'Download Compressed PDF',
        desc: 'Click Compress PDF, check the exact size reduction percentage, and download immediately.',
      },
    ],
    faqs: [
      {
        question: 'Which compression level should I choose for email or portals?',
        answer:
          'Recommended (~150 DPI) works best for most documents and keeps text sharp. Use Extreme (~72 DPI) when portals enforce strict KB/MB upload caps.',
      },
      {
        question: 'Does compressing a PDF add any watermark?',
        answer:
          'No. SafeLinkNow never stamps watermarks onto your compressed PDFs.',
      },
      {
        question: 'Will my compressed PDF remain readable?',
        answer:
          'Yes. Text remains clear and images are optimized carefully depending on the DPI mode you select.',
      },
      {
        question: 'How long are uploaded files kept?',
        answer:
          'Uploaded and compressed PDFs are stored temporarily and purged automatically within 15 minutes.',
      },
    ],
  },
  merge: {
    id: 'merge',
    name: 'Merge PDF Files Online Free',
    shortTitle: 'Merge PDF',
    path: '/pdf-converter/merge',
    summary:
      'Combine two or more PDF documents into a single clean PDF in seconds. Reorder files before merging using simple up/down controls.',
    stepsTitle: 'How to Merge Multiple PDFs into One',
    steps: [
      {
        title: 'Select Multiple PDFs',
        desc: 'Upload 2 or more PDF files from your phone or computer in one batch.',
      },
      {
        title: 'Arrange File Order',
        desc: 'Use the up and down arrow buttons beside each filename to set the exact page sequence.',
      },
      {
        title: 'Merge & Download',
        desc: 'Click Merge PDFs and download the combined single PDF document right away.',
      },
    ],
    faqs: [
      {
        question: 'How many PDF files can I combine together?',
        answer:
          'You can add multiple PDFs in a single merge job and arrange them in any order before combining.',
      },
      {
        question: 'Can I reorder pages or documents before merging?',
        answer:
          'Yes. Use the arrow buttons on each queued PDF file to move it up or down in the final document.',
      },
      {
        question: 'Does merging change the formatting of my original PDFs?',
        answer:
          'No. Pages preserve their original dimensions, fonts, and layout when combined.',
      },
      {
        question: 'Is there any login or software download required?',
        answer:
          'No. SafeLinkNow Merge PDF works directly inside Chrome, Safari, Firefox, and mobile browsers.',
      },
    ],
  },
  split: {
    id: 'split',
    name: 'Split PDF Online Free',
    shortTitle: 'Split PDF',
    path: '/pdf-converter/split',
    summary:
      'Preview every page thumbnail in your browser, select specific pages or custom ranges (like 1-3, 5, 8-10), and export them as one extracted PDF or a ZIP of individual single-page PDFs.',
    stepsTitle: 'How to Split or Extract PDF Pages',
    steps: [
      {
        title: 'Upload PDF for Preview',
        desc: 'Drop your PDF file to automatically generate fast visual thumbnails for every page.',
      },
      {
        title: 'Select Pages or Ranges',
        desc: 'Click individual page thumbnails or type ranges like 1-3, 5, 8-10 directly.',
      },
      {
        title: 'Export PDF or ZIP',
        desc: 'Choose Single PDF or Individual PDFs (ZIP) and download your extracted pages.',
      },
    ],
    faqs: [
      {
        question: 'Can I extract non-consecutive pages like 1, 4, and 7-9?',
        answer:
          'Yes. You can either click individual page thumbnails or enter comma-separated ranges such as 1, 4, 7-9.',
      },
      {
        question: 'Can each extracted page be saved as its own PDF?',
        answer:
          'Yes. Select the ZIP Archive output format to receive every selected page as a separate PDF inside one ZIP download.',
      },
      {
        question: 'Why are page thumbnails shown before splitting?',
        answer:
          'Visual thumbnails let you verify the exact pages you are extracting without guessing page numbers.',
      },
      {
        question: 'Does splitting modify my original PDF file?',
        answer:
          'No. Your original file on your device remains completely untouched.',
      },
    ],
  },
  'jpg-to-pdf': {
    id: 'jpg-to-pdf',
    name: 'JPG to PDF Converter Online Free',
    shortTitle: 'JPG to PDF',
    path: '/pdf-converter/jpg-to-pdf',
    summary:
      'Convert JPG, JPEG, and PNG photos, scanned notes, or receipts into a neat A4 portrait/landscape or original-fit PDF file ready for sharing or printing.',
    stepsTitle: 'How to Convert JPG & PNG Images to PDF',
    steps: [
      {
        title: 'Upload JPG or PNG Images',
        desc: 'Add one or multiple photos and arrange them in the exact page order you want.',
      },
      {
        title: 'Choose Page Size & Orientation',
        desc: 'Pick standard A4 (Portrait or Landscape) or Fit to Image to match original photo dimensions.',
      },
      {
        title: 'Convert & Download PDF',
        desc: 'Click Convert Images to PDF to generate and download your multi-page PDF instantly.',
      },
    ],
    faqs: [
      {
        question: 'Does JPG to PDF also support PNG screenshots?',
        answer:
          'Yes. Both JPG/JPEG photos and PNG images are supported and can even be mixed in the same PDF.',
      },
      {
        question: 'Should I choose A4 or Fit to Image?',
        answer:
          'Choose A4 when printing or submitting formal scanned documents. Choose Fit to Image if your images have mixed aspect ratios.',
      },
      {
        question: 'Can I change the photo sequence before converting?',
        answer:
          'Yes. Use the up and down arrow controls on the file list to order every image page.',
      },
      {
        question: 'Are photos compressed heavily when converted?',
        answer:
          'No. Images remain sharp and legible for document submissions and reading.',
      },
    ],
  },
  'pdf-to-jpg': {
    id: 'pdf-to-jpg',
    name: 'PDF to JPG Converter Online Free',
    shortTitle: 'PDF to JPG',
    path: '/pdf-converter/pdf-to-jpg',
    summary:
      'Turn each page of a PDF document into crisp JPG images at 72 DPI (web), 150 DPI (standard), or 300 DPI (print quality) with adjustable JPEG quality.',
    stepsTitle: 'How to Convert PDF Pages to JPG Images',
    steps: [
      {
        title: 'Upload Your PDF',
        desc: 'Drop the PDF document whose pages you want to turn into standalone JPG pictures.',
      },
      {
        title: 'Select DPI & Quality',
        desc: 'Choose 72, 150, or 300 DPI resolution and adjust the JPEG quality slider (50%–100%).',
      },
      {
        title: 'Download ZIP or Individual Pages',
        desc: 'Download all pages together as a ZIP archive or save individual page JPGs directly.',
      },
    ],
    faqs: [
      {
        question: 'Which DPI setting should I pick for PDF to JPG?',
        answer:
          'Use 150 DPI for clear social/screen sharing, 72 DPI for lightweight previews, and 300 DPI when crisp printing or zoom detail is needed.',
      },
      {
        question: 'Can I download just one page instead of the whole ZIP?',
        answer:
          'Yes. After conversion finishes, SafeLinkNow displays both the full ZIP button and individual download buttons for every page.',
      },
      {
        question: 'What JPEG quality percentage is recommended?',
        answer:
          'The default 90% setting balances crisp text and small image file size.',
      },
      {
        question: 'Does it work on Android and iPhone browsers?',
        answer:
          'Yes. You can upload PDFs directly from mobile storage and save the JPGs straight to your phone.',
      },
    ],
  },
  protect: {
    id: 'protect',
    name: 'Protect PDF with Password Online Free',
    shortTitle: 'Protect PDF',
    path: '/pdf-converter/protect',
    summary:
      'Encrypt confidential contracts, financial statements, ID scans, and academic PDFs with strong AES-256 password protection before sending them online.',
    stepsTitle: 'How to Lock a PDF with a Password',
    steps: [
      {
        title: 'Select PDF Document',
        desc: 'Upload the PDF file you want to lock against unauthorized viewing.',
      },
      {
        title: 'Enter Strong Password',
        desc: 'Type and confirm your custom password—never logged or saved on our servers.',
      },
      {
        title: 'Encrypt & Download',
        desc: 'Click Protect PDF to apply AES-256 encryption and download the locked PDF.',
      },
    ],
    faqs: [
      {
        question: 'What encryption strength does Protect PDF use?',
        answer:
          'SafeLinkNow encrypts locked PDFs using modern AES-256 standard PDF encryption.',
      },
      {
        question: 'Do you store or log my PDF password?',
        answer:
          'Never. Your password lives only in volatile memory for the millisecond needed to encrypt the file and is never logged.',
      },
      {
        question: 'Can a locked PDF be opened in Adobe Acrobat or Chrome?',
        answer:
          'Yes. Any standard PDF viewer (Chrome, Edge, Safari, Adobe Reader, Preview) will prompt for your password cleanly.',
      },
      {
        question: 'What happens if I forget my password?',
        answer:
          'Because we do not store passwords and use strong AES-256 encryption, always keep a backup copy of your password safely.',
      },
    ],
  },
  unlock: {
    id: 'unlock',
    name: 'Unlock PDF Online Free',
    shortTitle: 'Unlock PDF',
    path: '/pdf-converter/unlock',
    summary:
      'Remove the opening password from your authorized bank statements, bills, or personal PDF files so you no longer need to re-type the password every time.',
    stepsTitle: 'How to Remove Password Security from a PDF',
    steps: [
      {
        title: 'Upload Locked PDF',
        desc: 'Select the password-protected PDF file that you own or have permission to unlock.',
      },
      {
        title: 'Provide Existing Password',
        desc: 'Enter the document’s valid opening password to authorize decryption.',
      },
      {
        title: 'Download Unlocked PDF',
        desc: 'Click Unlock & Remove Password to download an open copy ready for printing or merging.',
      },
    ],
    faqs: [
      {
        question: 'Can Unlock PDF open a file if I do not know the password?',
        answer:
          'No. For security and legal compliance, SafeLinkNow only removes password prompts when you enter the correct authorized password.',
      },
      {
        question: 'Why remove a password from my own PDF?',
        answer:
          'Many bank statements and salary slips require typing a password every time you open, merge, or print them. Unlocking lets you archive an open copy.',
      },
      {
        question: 'Is my existing password saved anywhere?',
        answer:
          'No. Passwords are used solely during the one-time decryption request and immediately discarded.',
      },
      {
        question: 'Will my unlocked PDF work with Compress or Merge tools?',
        answer:
          'Yes. Once unlocked, you can immediately compress, split, or merge the file.',
      },
    ],
  },
};

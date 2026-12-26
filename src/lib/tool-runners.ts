/**
 * Slug → lazily-loaded tool module. Each module exports `run: ToolRunner`.
 */

import type { ToolRunner } from './pdf-runtime';

export const runners: Record<string, () => Promise<{ run: ToolRunner }>> = {
  'dark-to-light': () => import('./pdf-dark-to-light'),
  'pages-per-sheet': () => import('./pdf-pages-per-sheet'),
  'grayscale-pdf': () => import('./pdf-grayscale'),
  merge: () => import('./pdf-merge'),
  'scanned-pdf-cleaner': () => import('./pdf-clean-scan'),
  'pdf-booklet-maker': () => import('./pdf-booklet'),
  'split-pdf': () => import('./pdf-split'),
  'extract-pages': () => import('./pdf-extract-pages'),
  'organize-pdf': () => import('./pdf-organize'),
  'rotate-pdf': () => import('./pdf-rotate'),
  'crop-pdf': () => import('./pdf-crop'),
  'add-page-numbers': () => import('./pdf-add-page-numbers'),
  compress: () => import('./pdf-compress'),
  'pdf-to-jpg': () => import('./pdf-to-jpg'),
  'image-to-pdf': () => import('./pdf-image-to-pdf'),
  'compress-pdf-kb': () => import('./pdf-compress-kb'),
  'exam-photo-resizer': () => import('./image-tools').then((m) => ({ run: m.runExamPhotoResizer })),
  'photo-name-date': () => import('./image-tools').then((m) => ({ run: m.runPhotoNameDate })),
  'signature-cleaner': () => import('./image-tools').then((m) => ({ run: m.runSignatureCleaner })),
  'image-compressor': () => import('./image-tools').then((m) => ({ run: m.runImageCompressor })),
  'image-converter': () => import('./image-tools').then((m) => ({ run: m.runImageConverter })),
  'passport-photo-sheet': () => import('./image-tools').then((m) => ({ run: m.runPassportPhotoSheet })),
  'merge-photo-signature': () => import('./image-tools').then((m) => ({ run: m.runMergePhotoSignature })),
  'id-card-merge': () => import('./image-tools').then((m) => ({ run: m.runIdCardMerge })),
  'image-cropper': () => import('./image-tools').then((m) => ({ run: m.runImageCropper })),
  'unlock-pdf': () => import('./pdf-extra').then((m) => ({ run: m.runUnlockPdf })),
  'watermark-pdf': () => import('./pdf-extra').then((m) => ({ run: m.runWatermarkPdf })),
  'pdf-to-text': () => import('./pdf-extra').then((m) => ({ run: m.runPdfToText })),
};

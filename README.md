# Sound Test - Browser-Based Audio Tools

A fast, privacy-first collection of browser-based audio testing tools built with Next.js 14 and Web Audio API.

## Features

### ✅ Completed Features (MVP)
- **Tone Generator** - Generate tones, noise, and frequency sweeps with export functionality
- **Chromatic Tuner** - Real-time frequency detection and tuning assistance
- **Hearing Check** - Basic frequency hearing test with medical disclaimer
- **Educational Guides** - Comprehensive guides for headphone and microphone testing
- **SEO Optimized** - Complete metadata, sitemap, and robots.txt

### 🚧 Coming Soon
- Headphone Tests (stereo imaging, frequency response, driver quality)
- Microphone Tests (level meter, latency, audio quality)
- Metronome (precise timing with customizable patterns)
- Audio Recorder (local recording with waveform display)
- Audio Troubleshooter (diagnostic and fix recommendations)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Audio**: Web Audio API + AudioWorklet
- **Internationalization**: next-intl
- **Deployment**: Vercel

## Key Features

### Privacy-First Design
- All audio processing happens locally in your browser
- No server-side audio uploads or storage
- No tracking or data collection
- Complete user control over audio data

### Performance Optimized
- Web Audio API for low-latency audio processing
- SharedArrayBuffer support for AudioWorklet
- Optimized for Core Web Vitals
- Fast loading and responsive UI

### Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader friendly
- Reduced motion support

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/sound-test.git
cd sound-test
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env.local
```

4. Run development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── generator/          # Tone Generator
│   ├── tuner/             # Chromatic Tuner
│   ├── hearing-check/     # Hearing Test
│   ├── guides/            # Educational Guides
│   └── ...                # Other pages
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components
│   └── ...               # Feature components
├── lib/                  # Utility libraries
│   ├── audio/            # Audio processing utilities
│   └── i18n/             # Internationalization
└── hooks/                # Custom React hooks
```

## Audio Tools

### Tone Generator
- Generate pure tones at specific frequencies
- Create frequency sweeps from low to high
- Generate various noise types (white, pink, brown)
- Export audio as WAV files
- Multiple waveform types (sine, square, sawtooth, triangle)

### Chromatic Tuner
- Real-time frequency detection
- Visual tuning meter with cents display
- Reference tone generator
- Calibratable reference pitch (A440/A432)
- Quick frequency selection

### Hearing Check
- Basic frequency hearing test
- Age-based comparison
- Export test results
- Medical disclaimer
- Educational purposes only

## Browser Support

- Chrome 66+ (recommended)
- Firefox 60+
- Safari 14.1+
- Edge 79+

**Note**: Some features require modern browser support for Web Audio API and SharedArrayBuffer.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Web Audio API documentation
- shadcn/ui component library
- Next.js team for the excellent framework
- Tailwind CSS for the utility-first CSS framework

## Support

For questions, issues, or feature requests, please:
1. Check the [Issues](https://github.com/your-username/sound-test/issues) page
2. Create a new issue if needed
3. Contact us through the website

---

**Note**: This is an educational project. The hearing check tool is not a substitute for professional medical evaluation.
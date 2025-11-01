# AI Chat Platform - Design Guidelines

## Design Approach

**Selected Approach**: Modern SaaS Productivity System
Drawing inspiration from ChatGPT, Linear, Notion, and Claude - prioritizing clarity, efficiency, and professional polish. This is a utility-focused application where information density and interaction efficiency drive the design.

**Core Principles**:
1. **Clarity Over Decoration**: Clean layouts that prioritize content and functionality
2. **Consistent Information Architecture**: Predictable patterns across all model types
3. **Professional Polish**: Enterprise-grade feel with refined details
4. **Adaptive Density**: Comfortable information presentation without feeling sparse

---

## Typography System

### Font Families
- **Primary (Interface)**: Inter or SF Pro Display via CDN
- **Monospace (Code)**: JetBrains Mono or Fira Code via CDN

### Type Scale
- **Page Titles**: text-3xl font-semibold (30px)
- **Section Headers**: text-2xl font-semibold (24px)
- **Card Titles**: text-lg font-medium (18px)
- **Body Text**: text-base font-normal (16px)
- **Secondary Text**: text-sm font-normal (14px)
- **Captions/Metadata**: text-xs font-medium (12px)
- **Code Blocks**: text-sm font-mono (14px monospace)

### Line Heights
- Headings: leading-tight (1.25)
- Body text: leading-relaxed (1.625)
- Code: leading-6 (1.5)

---

## Layout System

### Spacing Primitives
**Tailwind units**: 2, 4, 6, 8, 12, 16, 24
- Micro spacing (icons, badges): 2, 4
- Component padding: 4, 6, 8
- Section spacing: 12, 16, 24
- Page margins: 16, 24

### Grid System
- **Sidebar**: Fixed 280px desktop, full-width mobile with slide-out
- **Main Content**: flex-1 with max-w-4xl for chat threads (optimal reading width)
- **Dashboard Grid**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6

### Breakpoints (Tailwind defaults)
- Mobile: base (< 640px)
- Tablet: md (768px)
- Desktop: lg (1024px)
- Wide: xl (1280px)

---

## Component Library

### 1. Sidebar Navigation
**Desktop Layout**:
- Width: 280px fixed
- Padding: p-4
- Sections stacked vertically with mb-8 between major groups

**Structure (top to bottom)**:
1. **Header**: Brand logo/name + New Chat button (h-12)
2. **Search Bar**: Full-width input with search icon, rounded-lg, h-10
3. **Model Sections**: Collapsible accordions
   - Section header: flex justify-between items-center, py-3, text-sm font-medium
   - Chat items: pl-3, py-2.5, rounded-md, truncate text
   - Metadata row: flex justify-between, text-xs, mt-1
4. **Footer**: User profile + settings (fixed bottom, p-4, border-t)

**Mobile**: 
- Hamburger icon (top-left, z-50)
- Overlay sidebar slides from left
- Backdrop with backdrop-blur-sm

### 2. Chat Interface

**Layout Structure**:
```
┌─────────────────────────────────────┐
│ Header: Chat name + Model badge     │ h-16, border-b
├─────────────────────────────────────┤
│                                     │
│    Message Thread (scrollable)      │ flex-1, overflow-y-auto
│                                     │
├─────────────────────────────────────┤
│ Input Composer                      │ h-auto, border-t, p-4
└─────────────────────────────────────┘
```

**Message Bubbles**:
- User messages: ml-auto, max-w-3xl, rounded-2xl, px-4, py-3
- AI messages: mr-auto, max-w-3xl, rounded-2xl, px-4, py-3
- Spacing between messages: space-y-4
- Timestamp: text-xs, mt-1, opacity-70
- Action buttons (regenerate, copy, rate): flex gap-2, mt-2

**Input Composer**:
- Container: flex flex-col gap-3
- Textarea: min-h-[56px], max-h-[200px], rounded-xl, p-4, resize-none
- Toolbar: flex justify-between items-center
  - Left: Attachment button, Model selector dropdown
  - Right: Character count (text-xs), Send button (h-10, px-6)

### 3. Model-Specific Components

**Image Generation Gallery**:
- Grid: grid-cols-1 md:grid-cols-2 gap-4
- Image cards: aspect-square, rounded-lg, overflow-hidden, relative
- Hover overlay: absolute inset-0, flex items-center justify-center, backdrop-blur-sm
- Actions: Download, Share, Regenerate buttons (icon-only, h-10 w-10)

**Code Display**:
- Container: rounded-lg, overflow-hidden, my-4
- Header bar: flex justify-between, px-4, py-2, text-xs
  - Language badge + Copy button
- Code block: p-4, overflow-x-auto, font-mono text-sm
- Line numbers: opacity-50, pr-4, select-none

**Video Generation Status**:
- Card: rounded-xl, p-6, border
- Progress bar: h-2, rounded-full, my-4
- Status text: text-sm font-medium, mb-2
- Preview: aspect-video, rounded-lg, mt-4

### 4. Dashboard Components

**Quick Start Cards**:
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Card: rounded-xl, p-6, border, hover:shadow-lg transition
- Icon: h-12 w-12, rounded-lg, mb-4
- Title: text-lg font-semibold, mb-2
- Description: text-sm, mb-4
- CTA button: w-full, h-10, rounded-lg

**Recent Chats List**:
- Item: flex items-start gap-4, p-4, rounded-lg, border
- Left: Model icon (h-10 w-10)
- Content: flex-1
  - Title: font-medium, mb-1
  - Preview: text-sm, truncate, opacity-70
  - Metadata: flex gap-4, text-xs, mt-2

**Usage Summary**:
- Container: rounded-xl, p-6, border
- Stats grid: grid grid-cols-2 gap-4
- Stat item: text-center
  - Value: text-2xl font-bold
  - Label: text-xs, mt-1

### 5. Pricing Page

**Layout**: 
- Hero section: text-center, py-24, max-w-3xl mx-auto
- Plans grid: grid-cols-1 md:grid-cols-3 gap-8, max-w-6xl mx-auto, py-16

**Pricing Cards**:
- Container: rounded-2xl, p-8, border-2, relative
- Popular badge: absolute -top-4, left-1/2, -translate-x-1/2, px-4, py-1, rounded-full, text-xs font-semibold
- Plan name: text-xl font-bold, mb-2
- Price: text-4xl font-bold, mb-1
- Billing period: text-sm, mb-6
- Features list: space-y-3, mb-8
  - Item: flex items-start gap-3, text-sm
  - Icon: h-5 w-5, flex-shrink-0
- CTA: w-full, h-12, rounded-lg, font-semibold

### 6. Authentication Pages

**Layout**: 
- Container: min-h-screen, flex items-center justify-center, p-4
- Form card: max-w-md, w-full, rounded-2xl, p-8, border

**Form Structure**:
- Title: text-2xl font-bold, mb-2, text-center
- Subtitle: text-sm, mb-8, text-center
- Input groups: space-y-4
- Input fields: h-12, rounded-lg, px-4, w-full
- Labels: text-sm font-medium, mb-2
- Submit button: w-full, h-12, rounded-lg, font-semibold, mt-6
- Divider: flex items-center gap-4, my-6
  - Line: flex-1, h-px
  - Text: text-sm
- Social buttons: grid gap-3
  - Button: h-12, rounded-lg, border, flex items-center justify-center gap-2

### 7. Profile Page

**Layout**: Two-column on desktop (md:grid-cols-3 gap-8)
- Sidebar: md:col-span-1 (Account nav)
- Main: md:col-span-2

**Settings Sections**:
- Section card: rounded-xl, p-6, border, mb-6
- Section title: text-lg font-semibold, mb-4
- Field groups: space-y-4
- Field row: flex justify-between items-center, py-3, border-b last:border-0
- Save button: h-10, px-6, rounded-lg

---

## Interactive States

### Buttons
- Primary: h-10, px-6, rounded-lg, font-medium
- Secondary: h-10, px-6, rounded-lg, border, font-medium
- Icon-only: h-10, w-10, rounded-lg, flex items-center justify-center
- Ghost: h-10, px-4, rounded-lg, font-medium

### Form Inputs
- Default: h-12, rounded-lg, border, px-4
- Focus: ring-2, ring-offset-2
- Error: border-2 (error tone)
- Disabled: opacity-50, cursor-not-allowed

### Cards
- Base: rounded-xl, border, transition-shadow
- Hover (interactive): hover:shadow-lg
- Active chat: border-2

---

## Icons
**Library**: Lucide React (via CDN)
**Sizes**: 
- Small (inline): h-4 w-4
- Medium (buttons): h-5 w-5
- Large (features): h-6 w-6
- Hero: h-12 w-12

---

## Accessibility
- All interactive elements: min-height 44px (touch target)
- Focus indicators: ring-2 ring-offset-2 on all interactive elements
- Form labels: Always visible, properly associated
- Icon buttons: Include aria-label
- Skip links: Positioned off-screen, visible on focus
- Semantic HTML: header, main, nav, article, aside

---

## Responsive Strategy

**Mobile-First Breakpoints**:
- Base: Single column, full-width cards, stacked navigation
- md (768px): Two-column grids, sidebar becomes slide-out
- lg (1024px): Three-column grids, persistent sidebar
- xl (1280px): Max content width, generous spacing

**Key Adaptations**:
- Sidebar: Hamburger menu → permanent sidebar at lg
- Chat input: Reduced padding on mobile (p-3 vs p-4)
- Dashboard grid: 1 col → 2 cols (md) → 3 cols (lg)
- Typography: Same scale (already optimized for mobile)

---

## Animation Guidelines

**Use sparingly**:
- Sidebar slide: transition-transform duration-300
- Message appearance: animate-in fade-in duration-200
- Card hover: transition-shadow duration-200
- Loading states: animate-pulse (skeleton screens)

**Avoid**:
- Page transitions
- Excessive micro-interactions
- Parallax effects
- Decorative animations

---

## Images

**Hero Image**: None - This is a tool-focused interface, not a marketing site
**Dashboard**: Model icon illustrations (small, 48x48px) for each AI model type
**Profile**: User avatars (40x40px rounded-full in sidebar, 80x80px in profile page)
**Empty States**: Simple illustration placeholders for empty chat lists (max 200px height)
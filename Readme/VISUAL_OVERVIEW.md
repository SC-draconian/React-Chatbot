# Visual Overview - AI Chatbot

## Layout

### Desktop

- Header with logo and product title
- Left sidebar for chat history and settings
- Main chat panel for messages and composer
- Bottom configuration row for assistant and theme controls

### Mobile

- Header stays visible at the top
- Sidebar becomes a slide-out drawer
- Main chat panel fills the available width
- Composer stays attached to the chat area footer

## Visual System

### Light Mode

- Soft blue-gray background gradient
- Glass-style cards with subtle borders
- Blue-to-violet accent gradients for primary actions
- High-contrast dark text for message content

### Dark Mode

- Deep navy background gradient
- Translucent dark panels with soft borders
- Brighter blue accent tones for focus and actions
- Light text with muted secondary labels

## Key Components

### Header

- Centered brand lockup
- Framed chatbot logo
- Gradient title text

### Sidebar

- Chat history grouped by date
- New chat action
- Settings entry point
- Export and clear-history actions

### Chat Area

- Scrollable message list
- Welcome message shown at the top
- User messages aligned right
- Assistant and system messages aligned left

### Composer

- Auto-resizing textarea
- Enter to send, Shift+Enter for a newline
- Disabled state while streaming responses

### Configuration

- Assistant selector
- Theme selector
- Inline status or error messaging for assistant setup

## Spacing

- Page padding: `24px` desktop, `16px` mobile
- Standard component gap: `12px` to `20px`
- Card radius: `12px` to `16px`
- Control height: about `40px`

## Interaction Notes

- The mobile menu opens from the left
- Escape closes the sidebar or settings modal
- Message view auto-scrolls as new content arrives
- Assistant SDKs are lazy-loaded to keep the initial bundle smaller

## Current App Identity

- App title: `AI Chatbot`
- Header icon: local chatbot SVG asset
- Theme source: `meta[name="color-scheme"]`

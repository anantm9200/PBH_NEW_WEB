const enhancedImages = [
  { url: '1', aspect: 1.5, isPortrait: false },
  { url: '2', aspect: 1.29, isPortrait: false },
  { url: '3', aspect: 0.59, isPortrait: true },
  { url: '4', aspect: 1.33, isPortrait: false },
  { url: '5', aspect: 1.5, isPortrait: false }
];
const textBlocks = [
  { label: 'Overview', text: 'Albatross Energetics is a thermal engineering...' },
  { label: 'The Challenge', text: 'Creating a unique brand identity...' },
  { label: 'Execution', text: 'Crafted a future-forward brand identity...' }
];
const slots = [];
let textIdx = 0;
let currentRow = [];
let currentRowAspectSum = 0;
const TARGET_ASPECT_SUM = 2.2; 

for (let i = 0; i < enhancedImages.length; i++) {
  const img = enhancedImages[i];
  if (img.aspect >= 2.0) {
    if (currentRow.length > 0) {
      slots.push({ type: 'justified-row', images: [...currentRow], aspectSum: currentRowAspectSum });
      currentRow = [];
      currentRowAspectSum = 0;
    }
    slots.push({ type: 'full-bleed-landscape', images: [img] });
    if (textIdx < textBlocks.length) {
      slots.push({ type: 'text', block: textBlocks[textIdx] });
      textIdx++;
    }
    continue;
  }
  currentRow.push(img);
  currentRowAspectSum += img.aspect;
  if (currentRowAspectSum >= TARGET_ASPECT_SUM) {
    slots.push({ type: 'justified-row', images: [...currentRow], aspectSum: currentRowAspectSum });
    if (textIdx < textBlocks.length) {
      slots.push({ type: 'text', block: textBlocks[textIdx] });
      textIdx++;
    }
    currentRow = [];
    currentRowAspectSum = 0;
  }
}
if (currentRow.length > 0) {
  if (currentRow.length === 1 && currentRow[0].aspect < 1.2) {
    slots.push({ type: 'single-padded', images: currentRow });
  } else {
    slots.push({ type: 'justified-row', images: currentRow, aspectSum: currentRowAspectSum, isLast: true });
  }
}
while (textIdx < textBlocks.length) {
  slots.push({ type: 'text', block: textBlocks[textIdx] });
  textIdx++;
}

for (let s = 0; s < slots.length - 1; s++) {
  if (slots[s].type === 'text' && slots[s + 1]?.type === 'text') {
    let imgIdx = -1;
    for (let j = s - 1; j >= 0; j--) {
      if (slots[j].type === 'justified-row' && slots[j].images.length >= 2) {
        imgIdx = j;
        break;
      }
    }
    if (imgIdx !== -1) {
      const imgSlot = slots[imgIdx];
      const half = Math.ceil(imgSlot.images.length / 2);
      const firstHalf = imgSlot.images.slice(0, half);
      const secondHalf = imgSlot.images.slice(half);
      if (secondHalf.length > 0) {
        slots[imgIdx] = { ...imgSlot, images: firstHalf, aspectSum: firstHalf.reduce((sum, im) => sum + im.aspect, 0) };
        slots.splice(s + 1, 0, { type: 'justified-row', images: secondHalf, aspectSum: secondHalf.reduce((sum, im) => sum + im.aspect, 0) });
      }
    } else {
      for (let j = s + 2; j < slots.length; j++) {
        if (slots[j].type === 'justified-row' && slots[j].images.length >= 2) {
          const imgSlot2 = slots[j];
          const half2 = Math.ceil(imgSlot2.images.length / 2);
          const firstHalf2 = imgSlot2.images.slice(0, half2);
          const secondHalf2 = imgSlot2.images.slice(half2);
          if (secondHalf2.length > 0) {
            slots[j] = { ...imgSlot2, images: secondHalf2, aspectSum: secondHalf2.reduce((sum, im) => sum + im.aspect, 0) };
            slots.splice(s + 1, 0, { type: 'justified-row', images: firstHalf2, aspectSum: firstHalf2.reduce((sum, im) => sum + im.aspect, 0) });
          }
          break;
        }
      }
    }
  }
}

console.log(JSON.stringify(slots.map(s => s.type), null, 2));

// Initialize Lenis for smooth scrolling
const lenis = new Lenis()

lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("sequence-canvas");
const context = canvas.getContext("2d");

canvas.width = 1920;
canvas.height = 1080;

const frameCount = 75;
const currentFrame = index => (
  `Living_Room_Sequence/Living_Updated_Curtain1_Yuva.${String(index).padStart(4, '0')}.jpeg`
);

const images = [];
const imageSeq = {
  frame: 0
};

for (let i = 0; i < frameCount; i++) {
  const img = new Image();
  img.src = currentFrame(i);
  images.push(img);
}

images[0].onload = render;

const seqTl = gsap.timeline({
  scrollTrigger: {
    trigger: "#sequence",
    start: "top top",
    end: "+=400%",
    scrub: 1.5,
    pin: true,
  }
});

seqTl.fromTo(".seq-center-text",
  { opacity: 1, y: 0 },
  { opacity: 0, y: -50, duration: 1 },
  0);

seqTl.to(imageSeq, {
  frame: frameCount - 1,
  snap: "frame",
  ease: "none",
  onUpdate: render,
  duration: 8
}, 1);

seqTl.fromTo("#opt-1", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 2);
seqTl.fromTo("#opt-2", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 4);
seqTl.fromTo("#opt-3", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 6);
seqTl.fromTo("#opt-4", { opacity: 0, y: 30, filter: "blur(5px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1 }, 8);

function render() {
  const img = images[imageSeq.frame];
  if (!img || !img.complete) return;

  context.clearRect(0, 0, canvas.width, canvas.height);

  const hRatio = canvas.width / img.width;
  const vRatio = canvas.height / img.height;
  const ratio = Math.max(hRatio, vRatio);

  const centerShift_x = (canvas.width - img.width * ratio) / 2;
  const centerShift_y = (canvas.height - img.height * ratio) / 2;


  context.drawImage(
    img,
    0, 0, img.width, img.height,
    centerShift_x, centerShift_y, img.width * ratio, img.height * ratio
  );
}

window.addEventListener('resize', () => {
  render();
});


const remoteCanvas = document.getElementById("remote-canvas");
const remoteContext = remoteCanvas.getContext("2d");
remoteCanvas.width = 1920;
remoteCanvas.height = 1080;

const remoteSeq = { frame: 0 };

function renderRemote() {
  const img = images[remoteSeq.frame];
  if (!img || !img.complete) return;
  remoteContext.clearRect(0, 0, remoteCanvas.width, remoteCanvas.height);
  const hRatio = remoteCanvas.width / img.width;
  const vRatio = remoteCanvas.height / img.height;
  const ratio = Math.max(hRatio, vRatio);
  const centerShift_x = (remoteCanvas.width - img.width * ratio) / 2;
  const centerShift_y = (remoteCanvas.height - img.height * ratio) / 2;
  remoteContext.drawImage(img, 0, 0, img.width, img.height, centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
}

if (images[0].complete) {
  renderRemote();
} else {
  images[0].addEventListener('load', renderRemote);
}

ScrollTrigger.create({
  trigger: "#remote",
  start: "top bottom",
  onEnter: renderRemote
});

const btnCurtain = document.getElementById("btn-curtain");
let isCurtainOpen = false;

btnCurtain.addEventListener("click", () => {
  if (!isCurtainOpen) {
    gsap.to(remoteSeq, {
      frame: frameCount - 1,
      snap: "frame",
      ease: "power2.inOut",
      duration: 2.5,
      onUpdate: renderRemote
    });
    isCurtainOpen = true;
  } else {
    gsap.to(remoteSeq, {
      frame: 0,
      snap: "frame",
      ease: "power2.inOut",
      duration: 2.5,
      onUpdate: renderRemote
    });
    isCurtainOpen = false;
  }
});

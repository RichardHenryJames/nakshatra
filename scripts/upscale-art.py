"""Enlarges the source art 4x with Real-ESRGAN (BSD-3, github.com/xinntao/Real-ESRGAN) for 4K screens.

Usage: python scripts/upscale-art.py <RealESRGAN_x4plus.pth>
Needs torch, numpy and pillow. Outputs go to art/upscaled/ (not committed).
"""
import sys
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image

ART = Path(__file__).resolve().parent.parent / "art"


class DenseBlock(nn.Module):
    def __init__(self, features=64, growth=32):
        super().__init__()
        for i in range(1, 6):
            out = features if i == 5 else growth
            setattr(self, f"conv{i}", nn.Conv2d(features + (i - 1) * growth, out, 3, 1, 1))
        self.act = nn.LeakyReLU(0.2, inplace=True)

    def forward(self, x):
        states = [x]
        for i in range(1, 5):
            states.append(self.act(getattr(self, f"conv{i}")(torch.cat(states, 1))))
        return self.conv5(torch.cat(states, 1)) * 0.2 + x


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.rdb1, self.rdb2, self.rdb3 = DenseBlock(), DenseBlock(), DenseBlock()

    def forward(self, x):
        return self.rdb3(self.rdb2(self.rdb1(x))) * 0.2 + x


class RRDBNet(nn.Module):
    """The x4plus architecture, matching the published weights."""

    def __init__(self, blocks=23):
        super().__init__()
        self.conv_first = nn.Conv2d(3, 64, 3, 1, 1)
        self.body = nn.Sequential(*[Block() for _ in range(blocks)])
        for name in ("conv_body", "conv_up1", "conv_up2", "conv_hr"):
            setattr(self, name, nn.Conv2d(64, 64, 3, 1, 1))
        self.conv_last = nn.Conv2d(64, 3, 3, 1, 1)
        self.act = nn.LeakyReLU(0.2, inplace=True)

    def forward(self, x):
        feat = self.conv_first(x)
        feat = feat + self.conv_body(self.body(feat))
        feat = self.act(self.conv_up1(F.interpolate(feat, scale_factor=2, mode="nearest")))
        feat = self.act(self.conv_up2(F.interpolate(feat, scale_factor=2, mode="nearest")))
        return self.conv_last(self.act(self.conv_hr(feat)))


def upscale(model, rgb, tile=192, pad=12):
    """Processes overlapping tiles to keep memory flat."""
    h, w, _ = rgb.shape
    out = np.zeros((h * 4, w * 4, 3), np.float32)
    x = torch.from_numpy(rgb.transpose(2, 0, 1)[None]).float()
    for top in range(0, h, tile):
        for left in range(0, w, tile):
            t0, l0 = max(top - pad, 0), max(left - pad, 0)
            t1, l1 = min(top + tile + pad, h), min(left + tile + pad, w)
            with torch.inference_mode():
                piece = model(x[:, :, t0:t1, l0:l1]).clamp_(0, 1)[0].numpy().transpose(1, 2, 0)
            bottom, right = min(top + tile, h), min(left + tile, w)
            out[top * 4:bottom * 4, left * 4:right * 4] = piece[(top - t0) * 4:(bottom - t0) * 4, (left - l0) * 4:(right - l0) * 4]
    return out


def main():
    torch.set_num_threads(torch.get_num_threads())
    state = torch.load(sys.argv[1], map_location="cpu", weights_only=True)
    model = RRDBNet()
    model.load_state_dict(state.get("params_ema", state.get("params", state)))
    model.eval()
    (ART / "upscaled").mkdir(exist_ok=True)
    for name in ("planets", "tarot-1", "tarot-3", "tarot-4", "nebula"):
        target = ART / "upscaled" / f"{name}.png"
        if target.exists():
            continue
        started = time.time()
        source = Image.open(ART / f"{name}.png")
        data = np.asarray(source.convert("RGBA"), np.float32) / 255
        alpha = data[:, :, 3:]
        # Upscale over black so transparent areas cannot bleed colour into the edges.
        big = upscale(model, data[:, :, :3] * alpha)
        if source.mode == "RGBA":
            big_alpha = np.asarray(
                Image.fromarray((alpha[:, :, 0] * 255).astype(np.uint8)).resize((source.width * 4, source.height * 4), Image.LANCZOS),
                np.float32,
            )[:, :, None] / 255
            big = np.concatenate([np.clip(big / np.maximum(big_alpha, 1 / 255), 0, 1), big_alpha], 2)
        Image.fromarray((big * 255 + 0.5).astype(np.uint8)).save(target, compress_level=3)
        print(f"{name}: {source.width}x{source.height} -> {big.shape[1]}x{big.shape[0]} in {time.time() - started:.0f}s", flush=True)


if __name__ == "__main__":
    main()

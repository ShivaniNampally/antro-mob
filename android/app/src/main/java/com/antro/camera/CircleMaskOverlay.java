package com.antro.camera;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.util.AttributeSet;
import android.view.View;

/**
 * A square view that covers the camera preview and masks it with a circular cut-out using
 * PorterDuff.Mode.CLEAR. Everything outside the circle becomes semi-transparent black, while the
 * centre stays fully transparent so the preview is visible.
 */
public class CircleMaskOverlay extends View {

    private final Paint dimPaint = new Paint();
    private final Paint clearPaint = new Paint();

    public CircleMaskOverlay(Context context, AttributeSet attrs) {
        super(context, attrs);
        setLayerType(LAYER_TYPE_HARDWARE, null); // Required for PorterDuff CLEAR on HW accel

        // Fill with the same pastel blue as RN bg (hex #D5E1FF)
        dimPaint.setColor(0xFFD5E1FF);
        dimPaint.setStyle(Paint.Style.FILL);

        // Paint that will clear pixels (punch a hole)
        clearPaint.setAntiAlias(true);
        clearPaint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR));
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        // Fill entire view with dim colour
        canvas.drawRect(0, 0, getWidth(), getHeight(), dimPaint);

        // Punch out the circle
        float radius = Math.min(getWidth(), getHeight()) / 2f;
        canvas.drawCircle(getWidth() / 2f, getHeight() / 2f, radius, clearPaint);
    }
} 
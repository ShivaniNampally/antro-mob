package com.antro.camera;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.util.AttributeSet;
import android.view.View;

public class FaceBoxOverlay extends View {
    private Rect faceRect = null;
    private final Paint paint;
    
    // Firebase-style coordinate transformation variables
    private int previewWidth = 0;
    private int previewHeight = 0;
    private int imageWidth = 0;
    private int imageHeight = 0;
    private boolean isFrontFacing = true;

    public FaceBoxOverlay(Context context, AttributeSet attrs) {
        super(context, attrs);
        paint = new Paint();
        paint.setColor(Color.GREEN);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(6f);
    }

    public void setImageSourceInfo(int imageWidth, int imageHeight, boolean isFrontFacing) {
        this.imageWidth = imageWidth;
        this.imageHeight = imageHeight;
        this.isFrontFacing = isFrontFacing;
    }

    public void setFaceRect(Rect rect) {
        this.faceRect = rect;
        invalidate(); // Redraw the view
    }

    // Firebase-style coordinate transformation methods
    private float scaleX(float horizontal) {
        if (imageWidth == 0) return horizontal;
        return horizontal * getWidth() / imageWidth;
    }

    private float scaleY(float vertical) {
        if (imageHeight == 0) return vertical;
        return vertical * getHeight() / imageHeight;
    }

    private float translateX(float x) {
        if (isFrontFacing) {
            return getWidth() - scaleX(x);
        } else {
            return scaleX(x);
        }
    }

    private float translateY(float y) {
        return scaleY(y);
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        if (faceRect != null && imageWidth > 0 && imageHeight > 0) {
            // Use Firebase-style transformation
            float left = translateX(faceRect.left);
            float top = translateY(faceRect.top);
            float right = translateX(faceRect.right);
            float bottom = translateY(faceRect.bottom);
            
            // Ensure left < right after mirroring
            if (left > right) {
                float temp = left;
                left = right;
                right = temp;
            }
            
            canvas.drawRect(left, top, right, bottom, paint);
        }
    }
} 
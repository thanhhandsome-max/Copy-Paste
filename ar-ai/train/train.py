"""
Train script (transfer learning) using MobileNetV2 for 2-class classification.

Setup (Windows PowerShell):
  1) Create virtual environment:
     python -m venv .venv
     .venv\\Scripts\\Activate.ps1

  2) Install dependencies:
     pip install -r requirements.txt

  3) Prepare dataset folder structure:
     dataset/
       train/
         box1/  (images for class 1)
         box2/  (images for class 2)
       val/   (optional)
         box1/
         box2/

Usage:
  python train.py --data_dir ../dataset --epochs 10 --batch_size 16 --out_dir ../saved_model

After training, convert to TF.js:
  tensorflowjs_converter --input_format=tf_saved_model ./saved_model ../src/public/model

"""

import argparse
import os
import sys

# TensorFlow imports
try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers, models  # type: ignore
except ImportError as e:
    print("ERROR: TensorFlow not found. Please install dependencies:")
    print("  pip install -r requirements.txt")
    sys.exit(1)


def build_model(num_classes):
    base = tf.keras.applications.MobileNetV2(input_shape=(224,224,3), include_top=False, weights='imagenet')
    base.trainable = False
    inp = layers.Input(shape=(224,224,3))
    x = tf.keras.applications.mobilenet_v2.preprocess_input(inp)
    x = base(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.2)(x)
    out = layers.Dense(num_classes, activation='softmax')(x)
    model = models.Model(inputs=inp, outputs=out)
    return model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--data_dir', required=True)
    parser.add_argument('--epochs', type=int, default=10)
    parser.add_argument('--batch_size', type=int, default=16)
    parser.add_argument('--out_dir', default='../saved_model')
    args = parser.parse_args()

    train_dir = os.path.join(args.data_dir, 'train')
    val_dir = os.path.join(args.data_dir, 'val')

    train_datagen = tf.keras.preprocessing.image.ImageDataGenerator(
        rotation_range=15,
        width_shift_range=0.1,
        height_shift_range=0.1,
        shear_range=0.1,
        zoom_range=0.1,
        horizontal_flip=True,
        rescale=None
    )

    train_gen = train_datagen.flow_from_directory(train_dir, target_size=(224,224), batch_size=args.batch_size, class_mode='categorical')

    if os.path.exists(val_dir):
        val_datagen = tf.keras.preprocessing.image.ImageDataGenerator()
        val_gen = val_datagen.flow_from_directory(val_dir, target_size=(224,224), batch_size=args.batch_size, class_mode='categorical')
    else:
        val_gen = None

    num_classes = len(train_gen.class_indices)
    print('Class indices:', train_gen.class_indices)

    model = build_model(num_classes)
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-4), loss='categorical_crossentropy', metrics=['accuracy'])
    model.summary()

    callbacks = [
        tf.keras.callbacks.ModelCheckpoint('best.h5', monitor='val_accuracy' if val_gen else 'loss', save_best_only=True),
        tf.keras.callbacks.ReduceLROnPlateau(monitor='val_loss' if val_gen else 'loss', factor=0.5, patience=3)
    ]

    history = model.fit(train_gen, epochs=args.epochs, validation_data=val_gen, callbacks=callbacks)

    # Save as SavedModel for tensorflowjs_converter
    os.makedirs(args.out_dir, exist_ok=True)
    model.save(args.out_dir)
    print('Saved model to', args.out_dir)

if __name__ == '__main__':
    main()

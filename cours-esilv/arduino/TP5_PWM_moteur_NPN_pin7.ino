const int pwmPin = 10;
const int dirPin = 9;
const int dirPin2 = 8;
const int encoderA = 2;
const int trigPin = 6;
const int echoPin = 7;

volatile int ticks = 0;
const int ticksParTour = 360;
unsigned long dernierTemps = 0;

void compterTick() {
  ticks++;
}

long mesurerDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duree = pulseIn(echoPin, HIGH);
  return duree * 0.034 / 2;
}

void setup() {
  pinMode(pwmPin, OUTPUT);
  pinMode(dirPin, OUTPUT);
  pinMode(dirPin2, OUTPUT);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(encoderA, INPUT);
  digitalWrite(dirPin, HIGH);
  digitalWrite(dirPin2, LOW);
  attachInterrupt(digitalPinToInterrupt(encoderA), compterTick, RISING);
  Serial.begin(9600);
}

void loop() {
  long distance = mesurerDistance();

  int pwmValue;
  if (distance < 10) {
    pwmValue = 0;
  } else if (distance < 30) {
    pwmValue = map(distance, 10, 30, 0, 150);
  } else {
    pwmValue = map(distance, 30, 100, 150, 255);
    pwmValue = constrain(pwmValue, 150, 255);
  }

  analogWrite(pwmPin, pwmValue);

  if (millis() - dernierTemps >= 1000) {
    float tours = (float)ticks / ticksParTour;
    float vitesse = tours * 60;
    ticks = 0;
    dernierTemps = millis();

    Serial.print("Distance : ");
    Serial.print(distance);
    Serial.print(" cm | Vitesse : ");
    Serial.print(vitesse);
    Serial.println(" tr/min");
  }
}
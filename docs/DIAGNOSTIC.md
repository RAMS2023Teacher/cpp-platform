# Pre-unit and post-unit check

The same questions are given before and after the unit. Students may answer "I don't know yet". Made from `course/diagnostic.yaml`.

## Grade 7 · Rookie Season: Rookie Season check

**1. Which part of a VEX IQ robot runs the program and tells the motors what to do?**

- A. The battery
- **B. The Brain** (correct)
- C. The controller
- D. The wheels

Standard: 6-8.CS.a.4 (Identify and describe the use of sensors, actuators, and control systems in an embedded system (e.g., a robot, an e-textile, installation art, smart room).)  
Topic: Parts of a robot. Why: The Brain is the computer. The battery only supplies power, and the controller only sends joystick numbers.

**2. A team picks the small, light 2WD Lite chassis for Sumo. What is the most likely trade-off?**

- **A. It turns quickly, but heavier robots can push it around** (correct)
- B. It cannot turn at all
- C. It is the slowest robot in the room
- D. It uses twice as much battery

Standard: 6-8.CS.a.5 (Individually and collaboratively design and demonstrate the use of a device (e.g., robot, e-textile) to accomplish a task.)  
Topic: Choosing a design. Why: Light and small means nimble but easy to push. Every design gives something up.

**3. What shows on the Brain screen when this program has finished?**

```cpp
int main() {
  Brain.Screen.print("A");
  Brain.Screen.print("B");
  Brain.Screen.print("C");
}
```

- A. CBA
- **B. ABC** (correct)
- C. Only C
- D. Only A

Standard: 6-8.CT.d.5 (Trace programs step-by-step in order to predict their behavior.)  
Topic: Order of steps. Why: Statements run one at a time, top to bottom, and print adds to the same line.

**4. This program will not run. What is wrong?**

```cpp
int main() {
  Brain.Screen.print("Go Bots")
}
```

- A. The words need to be in capital letters
- **B. The line is missing a semicolon at the end** (correct)
- C. main should be spelled Main
- D. Nothing is wrong

Standard: 6-8.CS.a.7 (Identify steps involved in diagnosing and solving routine hardware and software problems (e.g., power, connections, application window or toolbar, cables, ports, network resources, video, sound) that occur during everyday computer use.)  
Topic: Finding errors. Why: Every C++ statement ends with a semicolon.

**5. How many notes does this program play?**

```cpp
for (int i = 0; i < 3; i++) {
  Brain.playNote(1, 0, 300);
  Brain.playNote(1, 2, 300);
}
```

- A. 2
- B. 3
- C. 5
- **D. 6** (correct)

Standard: 6-8.CT.b.1 (Design solutions that use repetition and conditionals.)  
Topic: Loops. Why: The loop runs 3 times and plays 2 notes each time, so 6.

**6. Why does a driving program put its joystick code inside while (true) { ... } ?**

- **A. So the robot checks the joysticks again and again while you drive** (correct)
- B. So the program runs one time and stops
- C. Because true makes the motors faster
- D. So the robot only drives forward

Standard: 6-8.CT.d.4 (Implement problem solutions using a programming language, including all of the following: looping behavior, conditional statements, expressions, variables, and functions.)  
Topic: Loops. Why: A forever loop keeps reading the joystick. Without it, the stick is read once.

**7. Controller.AxisA.position() gives a number from -100 to 100. The stick is pushed halfway down (toward you). What number is closest?**

- A. 100
- B. 50
- C. 0
- **D. -50** (correct)

Standard: 6-8.CT.b.2 (Use logical reasoning to predict outputs given varying inputs.)  
Topic: Joystick numbers. Why: Up is positive, down is negative, and halfway is about 50, so about -50.

**8. The joystick is pushed all the way up (100). What velocity does the left motor get?**

```cpp
int speed = 40;
LeftMotor.setVelocity(Controller.AxisA.position() * speed / 100, percent);
```

- A. 100
- **B. 40** (correct)
- C. 140
- D. 4

Standard: 6-8.CT.d.4 (Implement problem solutions using a programming language, including all of the following: looping behavior, conditional statements, expressions, variables, and functions.)  
Topic: Variables. Why: 100 * 40 / 100 = 40. The variable scales the stick so the robot is easier to control.

**9. A robot tips over backward when it climbs a steep ramp. Which change is most likely to help?**

- **A. Move the Brain toward the front and lower** (correct)
- B. Move the Brain to the back and higher
- C. Take off the front wheels
- D. Make the program longer

Standard: 6-8.CS.a.5 (Individually and collaboratively design and demonstrate the use of a device (e.g., robot, e-textile) to accomplish a task.)  
Topic: Weight and balance. Why: Weight low and toward the uphill end keeps the center of gravity inside the wheels.

**10. Your bot keeps failing the bridge. You swap the wheels, move the Brain and change the code all at once, and now it works. What is the problem with that?**

- A. Nothing, it works
- **B. You do not know which change fixed it** (correct)
- C. Wheels should never be changed
- D. The code is now too short

Standard: 6-8.CT.d.6 (Use an iterative approach in development and debugging to understand the dimensions of a problem clearly.)  
Topic: Testing and improving. Why: Change one thing, test, then change the next, so you know what each change did.

**11. You are holding no buttons. What does the arm do?**

```cpp
if (Controller.ButtonRUp.pressing()) {
  ArmMotor.spin(forward);
} else {
  ArmMotor.stop();
}
```

- A. It goes up
- B. It goes down
- **C. It stops** (correct)
- D. It spins forever

Standard: 6-8.CT.b.1 (Design solutions that use repetition and conditionals.)  
Topic: Decisions (if / else). Why: The condition is false, so the else part runs and the arm stops.

**12. Which of these is an output of the robot (something it moves or changes), not an input?**

- A. A joystick
- B. A controller button
- **C. A claw motor** (correct)
- D. A bumper switch

Standard: 6-8.CS.a.4 (Identify and describe the use of sensors, actuators, and control systems in an embedded system (e.g., a robot, an e-textile, installation art, smart room).)  
Topic: Parts of a robot. Why: Motors act on the world. Joysticks, buttons and switches send information in.

**13. For Sumo, which robot usually pushes hardest?**

- A. A light, fast robot with smooth wheels
- **B. A low, heavy robot with grippy wheels** (correct)
- C. A tall robot with the Brain on top
- D. Any robot at full speed

Standard: 6-8.CS.a.5 (Individually and collaboratively design and demonstrate the use of a device (e.g., robot, e-textile) to accomplish a task.)  
Topic: Pushing power. Why: Pushing needs grip and weight held low. Speed does not help if the wheels slip.

**14. The robot starts facing north. Which way is it facing when this program ends?**

```cpp
Drivetrain.driveFor(forward, 12, inches);
Drivetrain.turnFor(right, 90, degrees);
Drivetrain.driveFor(forward, 12, inches);
Drivetrain.turnFor(right, 90, degrees);
```

- A. North
- B. East
- **C. South** (correct)
- D. West

Standard: 6-8.CT.d.5 (Trace programs step-by-step in order to predict their behavior.)  
Topic: Order of steps. Why: Two right turns of 90 degrees make 180, so it faces south. Driving does not change which way it faces.

**15. In the maze, your robot's first move stops 3 inches short of the corner, so every move after it is off. What should you do first?**

- A. Rewrite the whole program
- B. Change the last move in the program
- **C. Fix the first move's distance, then run it again** (correct)
- D. Make the robot drive faster

Standard: 6-8.CT.d.6 (Use an iterative approach in development and debugging to understand the dimensions of a problem clearly.)  
Topic: Testing and improving. Why: Fix the first thing that goes wrong, one number at a time, and test again.

**16. What is the best way to start writing a program for a maze with five turns?**

- A. Type code until it works
- **B. Break the path into small moves and list them in order** (correct)
- C. Copy another team's program
- D. Write one long drive and hope

Standard: 6-8.CT.b.3 (Individually and collaboratively, decompose a problem and create a sub-solution for each of its parts (e.g., video game, robot obstacle course, making dinner).)  
Topic: Planning. Why: Breaking a big problem into small steps is decomposition.

## Grade 8 · Pro Season: Pro Season check

**1. A small gear on the motor drives a big gear on the wheel. Compared with the motor, the wheel turns...**

- A. Faster, with less pushing force
- **B. Slower, with more pushing force** (correct)
- C. At the same speed and force
- D. Backward and faster

Standard: 6-8.CS.a.5 (Individually and collaboratively design and demonstrate the use of a device (e.g., robot, e-textile) to accomplish a task.)  
Topic: Gears. Why: Small driving big gears down. You trade speed for torque.

**2. Why might a team choose the 4WD chassis for a pushing match, even though it turns more slowly?**

- **A. Four driven wheels give more grip and pushing power** (correct)
- B. It is the lightest chassis
- C. It needs no program
- D. It has the tallest Brain mount

Standard: 6-8.CS.a.5 (Individually and collaboratively design and demonstrate the use of a device (e.g., robot, e-textile) to accomplish a task.)  
Topic: Choosing a design. Why: More driven wheels on the floor means more traction, at the cost of turning.

**3. Which list has only sensors (parts that send information to the Brain)?**

- **A. Bumper Switch, Distance Sensor, Color Sensor** (correct)
- B. Smart Motor, Touch LED, Bumper Switch
- C. Claw motor, arm motor, wheels
- D. Battery, Brain, controller cable

Standard: 6-8.CS.a.4 (Identify and describe the use of sensors, actuators, and control systems in an embedded system (e.g., a robot, an e-textile, installation art, smart room).)  
Topic: Sensors and motors. Why: Sensors are inputs. Motors and the Touch LED's light are outputs.

**4. Your program downloads, but the left wheel never turns while the right one does. What should you check first?**

- **A. Whether the left motor's Smart Port matches the port in the Devices window** (correct)
- B. Whether the program has enough lines
- C. Whether the Brain screen is clean
- D. Whether the robot is facing north

Standard: 6-8.CS.a.7 (Identify steps involved in diagnosing and solving routine hardware and software problems (e.g., power, connections, application window or toolbar, cables, ports, network resources, video, sound) that occur during everyday computer use.)  
Topic: Finding errors. Why: A motor on the wrong port, or a loose cable, is the most common cause. Check connections before code.

**5. The robot starts facing north. Which way is it facing when this program ends?**

```cpp
Drivetrain.turnFor(right, 90, degrees);
Drivetrain.driveFor(forward, 10, inches);
Drivetrain.turnFor(left, 90, degrees);
Drivetrain.turnFor(left, 90, degrees);
```

- A. North
- B. East
- C. South
- **D. West** (correct)

Standard: 6-8.CT.d.5 (Trace programs step-by-step in order to predict their behavior.)  
Topic: Tracing code. Why: Right 90 faces east, then two lefts go back to north and on to west.

**6. A driver program reads the joystick but has no while (true) loop around it. What happens?**

- **A. The joystick is read once, so the robot does not respond while you drive** (correct)
- B. The robot drives twice as fast
- C. The program will not download
- D. Nothing changes

Standard: 6-8.CT.d.4 (Implement problem solutions using a programming language, including all of the following: looping behavior, conditional statements, expressions, variables, and functions.)  
Topic: Loops. Why: Without a loop the stick is read one time at the start.

**7. The bumper is NOT pressed. What does the robot do?**

```cpp
if (Bumper.pressing()) {
  Drivetrain.stop();
  TouchLED.setColor(red);
} else {
  Drivetrain.drive(forward);
}
```

- A. Stops and shows red
- **B. Drives forward** (correct)
- C. Stops with no light
- D. Turns right

Standard: 6-8.CT.b.1 (Design solutions that use repetition and conditionals.)  
Topic: Decisions (if / else). Why: The condition is false, so only the else part runs.

**8. How far does the robot drive in total?**

```cpp
for (int i = 0; i < 4; i++) {
  Drivetrain.driveFor(forward, 6, inches);
  Drivetrain.turnFor(right, 90, degrees);
}
```

- A. 6 inches
- B. 10 inches
- **C. 24 inches** (correct)
- D. 90 inches

Standard: 6-8.CT.d.5 (Trace programs step-by-step in order to predict their behavior.)  
Topic: Tracing code. Why: The loop runs 4 times, 6 inches each time, so 24 inches (a square).

**9. When does the robot stop?**

```cpp
Drivetrain.drive(forward);
while (Distance.distance(inches) > 8) {
  wait(20, msec);
}
Drivetrain.stop();
```

- A. After 8 seconds
- B. After driving 8 inches
- **C. When something is 8 inches away or closer** (correct)
- D. It never stops

Standard: 6-8.CT.b.1 (Design solutions that use repetition and conditionals.)  
Topic: Loops with a sensor. Why: The loop keeps waiting while the distance is more than 8. When it is 8 or less the loop ends and the robot stops.

**10. The Color Sensor reads about 5 over black tape and about 90 over the white floor. The program says "if (Color.brightness() < 40) it is on the line". The sensor reads 12. What does the program decide?**

- **A. On the line** (correct)
- B. Off the line
- C. The sensor is broken
- D. It cannot tell

Standard: 6-8.CT.b.2 (Use logical reasoning to predict outputs given varying inputs.)  
Topic: Sensor numbers. Why: 12 is less than the threshold 40, so the program treats it as the line.

**11. A team sets the line threshold to 95 when the white floor reads about 90. What goes wrong?**

- **A. The robot thinks the white floor is the line too** (correct)
- B. The robot can never see the line
- C. The motors run backward
- D. Nothing, any number works

Standard: 6-8.CT.b.5 (Recognize that boundaries need to be taken into account for an algorithm to produce correct results.)  
Topic: Sensor numbers. Why: 90 is below 95, so white counts as "line". A threshold has to sit between the two readings.

**12. Your program needs "back up 4 inches, then turn right 90" in five different places. What is the best way to write it?**

- A. Type the two lines five times
- **B. Make a function such as backUpAndTurn() and call it five times** (correct)
- C. Put the lines in a comment
- D. Use five different programs

Standard: 6-8.CT.a.2 (Define a simple function that represents a more complex task/problem and can be reused to solve similar tasks/problems.)  
Topic: Functions. Why: A function names a job once so it can be reused, and a fix in one place fixes all five.

**13. Why is main() below easier to read than one long list of motor commands?**

```cpp
int main() {
  followLineToEnd();
  stopBeforeWall();
  parkInZone();
}
```

- **A. The function names say what each part does and hide the details** (correct)
- B. Functions make the robot drive faster
- C. It uses less battery
- D. It is not easier to read

Standard: 6-8.CT.d.2 (Use functions to hide the detail in a program.)  
Topic: Functions. Why: Functions hide detail, so the main program reads like a plan.

**14. Plan A drives exact measured distances. Plan B drives until a sensor finds the wall. The robot is set down 3 inches off its start mark. Which plan is more likely to still work, and why?**

- A. Plan A, because numbers are always exact
- **B. Plan B, because the sensor reacts to where the wall really is** (correct)
- C. Both fail the same way
- D. Neither can work

Standard: 6-8.CT.d.1 (Individually and collaboratively compare algorithms to solve a problem, based on a given criteria (e.g., time, resource, accessibility).)  
Topic: Comparing plans. Why: Measured moves carry the starting error along. A sensor checks the real world each run.

**15. Your Collection Run works for the first two parts, then the robot misses the block. What is the best next step?**

- A. Start the whole program over
- **B. Test just the part that fails and change one thing at a time** (correct)
- C. Raise every speed to 100
- D. Swap robots with another team

Standard: 6-8.CT.d.6 (Use an iterative approach in development and debugging to understand the dimensions of a problem clearly.)  
Topic: Testing and improving. Why: Find the first part that fails, change one thing, and test again.

**16. The Collection Run has the robot leave the start box, follow a line, stop before a wall, collect a block and park. How should a team begin?**

- A. Write the whole program in one go and test at the end
- **B. Split it into those parts, and build and test one part at a time** (correct)
- C. Only write the parking part
- D. Wait and see what other teams do

Standard: 6-8.CT.b.3 (Individually and collaboratively, decompose a problem and create a sub-solution for each of its parts (e.g., video game, robot obstacle course, making dinner).)  
Topic: Planning. Why: Decomposition. Each part can be built, tested and scored on its own.

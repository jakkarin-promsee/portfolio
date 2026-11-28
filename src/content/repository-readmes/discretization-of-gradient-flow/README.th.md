# Discretization of Gradient Flow

## ภาพรวม

โครงการนี้ทดลองเปรียบเทียบ gradient descent สามวิธี — **Explicit GD**, **Implicit GD** และ **Newton GD** — โดยใช้เพียง **NumPy** เพื่อมองเห็นและควบคุม gradient flow ได้ชัด เป้าหมายคือศึกษาพฤติกรรมการลู่เข้าอย่างละเอียด

### วิธีที่นำมาเทียบ

**Explicit GD (gradient descent ปกติ)**

$$\theta_{k+1} = \theta_k - \eta \nabla L_k$$

อาศัย Taylor approximation อันดับหนึ่งซึ่งเป็นเส้นตรง อัปเดต parameter ไปตามทิศลบของ gradient ด้วย step size $\eta$ วิธีเรียบง่าย แต่ loss landscape ที่ stiff หรือ ill-conditioned อาจทำให้เดินยาก

**Implicit GD (Backward Euler บน quadratic approximation)**

$$\theta_{k+1} = (I + \eta H_k)^{-1} \left(\theta_k + \eta (H_k \theta_k - \nabla L_k)\right)$$

ใช้ Taylor approximation อันดับสองเพื่อคำนึงถึง curvature ของ loss แล้วแก้สมการของจุดถัดไปแบบ implicit จึงอัปเดตได้เสถียรขึ้นโดยเฉพาะบริเวณที่ stiff

**Newton GD (Newton’s method)**

$$\theta_{k+1} = \theta_k - H_k^{-1} \nabla L_k$$

ใช้ quadratic approximation เช่นกัน แต่กระโดดไปยัง optimum เฉพาะที่ของ approximation นั้นโดยตรง งานทดลองใช้ damping และ Armijo line search เพื่อลดความไม่เสถียรเมื่อ Hessian ill-conditioned หรือ step กระโดดเลยจุดที่ควรไป

### เป้าหมายการทดลอง

เปรียบเทียบข้อดีข้อจำกัดของแต่ละวิธี และดูความเร็วกับความเสถียรจาก validation-loss curves ระหว่าง training batches

### ผลการทดลอง

**ช่วงแรก:** ความเร็วที่เห็นคือ

$$\text{Newton GD} > \text{Implicit GD} > \text{Explicit GD}$$

Newton ไปใกล้ optimum ของ quadratic เฉพาะที่ได้เร็ว Implicit เดินตาม quadratic path แม้ช้ากว่า Newton ส่วน Explicit เดินตาม linear approximation จึงเริ่มช้าสุด

<p align="center"><img src="docs-src/result/short-convergence-speed.png" alt="validation loss ช่วง 0–45 batches หรือราว 0–1 epochs" width="450px"><br><em>รูป 1: เปรียบเทียบ validation loss ช่วงแรก (batch 0–45, ~0–1 epochs)</em></p>

**ช่วงยาว:** แนวโน้มที่เห็นคือ

$$\text{Implicit GD} > \text{Explicit GD}, \quad \text{Newton GD is unstable}$$

Implicit ลู่เข้าเร็วและเสถียรในระยะยาว ลักษณะคล้าย $1/x^2$ เทียบกับ $1/x$ ของ Explicit ซึ่งค่อย ๆ ลู่เข้าแต่ต้องฝึกนานกว่า Newton เร็วมากช่วงต้น แต่เมื่อ loss ต่ำกว่าประมาณ 4% ความไวของ Hessian ขยาย noise จน update เริ่มแกว่ง

<p align="center"><img src="docs-src/result/long-convergence-speed.png" alt="validation loss ตลอดการฝึกระยะยาว" width="450px"><br><em>รูป 2: เปรียบเทียบ validation loss เมื่อฝึกต่อเนื่อง</em></p>

สรุปจาก experiment: Explicit ช้าแต่ค่อย ๆ ไปถึงเป้า, Implicit มีเสถียรภาพและเร็วกว่าช่วงยาว, Newton เด่นที่สุดตอนเริ่มแต่ไวต่อ Hessian/noise ในช่วงท้าย

## โครงสร้างโปรเจกต์

```text
Project/
├── custom_library/
│   ├── core/
│   │   ├── baseLrModels.py                 # history(), predict(), save() และพื้นฐานโมเดล
│   │   └── baseLrModelsImplementHessain.py # loss, gradient, Hessian
│   ├── layers/
│   │   ├── denseLayer.py
│   │   └── activationLayer.py
│   ├── models/                         # training strategies
│   │   ├── explicitLrModel.py
│   │   ├── implicitLrModel.py
│   │   ├── newtonLrModel.py
│   │   └── optimizeNewtonLrModel.py
│   └── utils/
│       ├── history.py
│       ├── metrics.py
│       └── dataUtils.py
├── main.ipynb                          # experiment lab และขั้นตอนทั้งหมด
└── README.md                           # experiment report
```

## ที่มาของสมการ

### 1. Taylor series และรูปแบบการ discretize

ให้ $\Delta\theta$ เป็นการเปลี่ยนจากจุดปัจจุบัน Taylor series ประมาณ $L(\theta)$ ได้เป็น

$$
L(\theta + \Delta \theta) \approx L(\theta) + (\nabla L(\theta))^T (\Delta \theta) +
\frac{1}{2}(\Delta \theta)^T(\nabla^2 L(\theta)) (\Delta \theta) + \cdots
$$

เขียน $g_t$ แทน gradient และ $H_t$ แทน Hessian:

$$
L(\theta + \Delta \theta) \approx L(\theta) + g_t^T (\Delta \theta) +
\frac{1}{2}(\Delta \theta)^T H_t (\Delta \theta) + \cdots
$$

### 1.1 Explicit GD จากอันดับหนึ่ง

Explicit ใช้เฉพาะ Taylor term อันดับหนึ่ง และเลือก $\Delta\theta$ ให้ loss ลดมากที่สุดภายใต้ linear approximation:

$$
\Delta L \approx (\nabla L(\theta))^T \Delta \theta
= \lVert \nabla L(\theta) \rVert \lVert \Delta \theta \rVert \cos (\phi)
$$

ค่าจะติดลบที่สุดเมื่อ $\cos(\phi)=-1$ หรือ $\phi=180\degree$ จึงได้

$$\text{Explicit GD:} \quad \theta_{k+1} = \theta_k - \eta \nabla L(\theta)$$

### 1.2 Quadratic approximation

Taylor term อันดับสองเพิ่ม curvature เข้าไป รูปที่ใช้อธิบายในต้นฉบับคือ $L(\theta)=a\Delta\theta^2-b\Delta\theta+c$ โดย $\Delta\theta=\theta-\theta_0$ และมี term

$$\frac{1}{2}(\Delta\theta)^T H(\Delta\theta)$$

เมื่อแทน $\Delta\theta$ จะได้ quadratic form ของ $\theta$ พร้อม linear term จาก gradient และค่าคงที่:

$$
\begin{align*}
L(\theta) &\approx L(\theta_0) + g^T(\theta-\theta_0) + \frac{1}{2}(\theta-\theta_0)^T H(\theta-\theta_0) \\
&\approx \frac{1}{2}\theta^T H\theta + (g-H\theta_0)^T\theta + c
\end{align*}
$$

โดย $c$ รวม term ที่ไม่ขึ้นกับ $\theta$ จาก quadratic form นี้หา gradient ใกล้เคียงได้เพื่อนำไปสร้าง implicit update

### 1.3 Implicit GD จาก Backward Euler

Explicit ใช้ gradient ที่จุดปัจจุบัน $\theta_{k+1}=\theta_k-\eta\nabla L_k$ ส่วน Implicit ใช้ gradient ณ **จุดถัดไป**:

$$\theta_{k+1}=\theta_k-\eta\nabla L_{k+1}$$

เมื่อให้ quadratic approximation มี gradient $\nabla L(\theta)\approx H\theta-b$ แล้วแทนลง update:

$$
\begin{align*}
\theta_{k+1} &= \theta_k-\eta(H\theta_{k+1}-b) \\
\theta_{k+1}+\eta H\theta_{k+1} &= \theta_k+\eta b \\
(I+\eta H)\theta_{k+1} &= \theta_k+\eta b
\end{align*}
$$

ดังนั้น

$$\theta_{k+1}=(I+\eta H)^{-1}(\theta_k+\eta b)$$

เมื่อแทน $b=H\theta_k-g$ จะได้

$$\text{Implicit GD:}\quad \theta_{k+1}=(I+\eta H)^{-1}(\theta_k+\eta H\theta_k-\eta g)$$

นี่คือการหา step ที่สอดคล้องกับ slope ของจุดปลาย ไม่ได้ใช้เฉพาะ slope ที่จุดเริ่ม

### 1.4 Newton GD จาก stationary point

Newton ใช้ quadratic approximation แต่ไม่เดินทีละ $\eta$; ตั้ง gradient ของ approximation ให้เป็นศูนย์เพื่อกระโดดไป stationary point:

$$
L(\theta)\approx L(\theta_0)+g^T\Delta\theta+\frac{1}{2}(\Delta\theta)^T H(\Delta\theta)
$$

$$\nabla L(\theta)\approx g+H\Delta\theta$$

$$0\approx g+H\Delta\theta\quad\Rightarrow\quad H\Delta\theta\approx-g\quad\Rightarrow\quad\Delta\theta\approx-H^{-1}g$$

จึงได้ $\theta_{k+1}=\theta_k-H^{-1}g$

### 2. อัตราการลู่เข้า

ส่วนพิสูจน์เชิงรูปแบบของ convergence rates ยังอยู่ในแผนของต้นฉบับ: Explicit ภายใต้ fixed step size, ความเสถียรของ Backward Euler กับอัตราระยะยาวของ Implicit, และ local quadratic convergence กับความไม่เสถียรช่วงท้ายของ Newton ผลเชิงทดลองข้างต้นยังไม่ใช่ theorem ของอัตรา $1/x$ และ $1/x^2$

## Hessian: องค์ประกอบและสมบัติพื้นฐาน

### 2.1 มิติและความหมาย

Gradient อันดับหนึ่ง $\nabla L(\theta)\in\mathbb{R}^n$ บอก slope ส่วน Hessian อันดับสอง $\nabla^2L(\theta)=H(\theta)\in\mathbb{R}^{n\times n}$ บอก curvature

<p align="center"><img src="docs-src/latex/2.1.hessain-dimension.png" alt="มิติของ gradient และ Hessian" width="600px"></p>

### 2.2 ความสมมาตร

ตาม Clairaut’s theorem หาก mixed second partial derivatives ต่อเนื่องในบริเวณที่พิจารณา ลำดับการหาอนุพันธ์สลับกันได้:

$$
\frac{\partial^2 f}{\partial x_i\partial x_j}
=\frac{\partial^2 f}{\partial x_j\partial x_i}
\quad\Rightarrow\quad H_{ij}(\theta)=H_{ji}(\theta)
$$

### 2.3 Quadratic form

$Q(\mathbf{x})=\mathbf{x}^TH\mathbf{x}$ เป็น Taylor term อันดับสองที่บอก curvature ใกล้จุด critical:

$$
\begin{align*}
Q(\mathbf{x}) &= \mathbf{x}^TH\mathbf{x} \\
&=\sum_{i=1}^n\sum_{j=1}^n h_{ij}x_ix_j \\
&=\sum_{i=1}^n h_{ii}x_i^2 + 2\sum_{i<j}h_{ij}x_ix_j \quad (H\text{ symmetric})
\end{align*}
$$

ถ้า $Q(x)>0$ ทุกทิศทางที่ไม่เป็นศูนย์ (positive definite) จุด critical เป็น local minimum; ถ้า $Q(x)<0$ (negative definite) เป็น local maximum; ถ้ารับได้ทั้งบวกและลบ (indefinite) เป็น saddle point

### 2.4 Eigen-decomposition

Spectral theorem ระบุว่า symmetric $H\in\mathbb{R}^{n\times n}$ มี eigenvalues จริงและเลือก eigenvectors เป็นฐาน orthogonal ได้ แนวพิสูจน์ของต้นฉบับเริ่มจาก $Av=\lambda v$ แล้วคูณซ้ายด้วย conjugate transpose $v^\dagger$:

$$v^\dagger Av=\lambda(v^\dagger v)$$

เพราะ $A$ เป็น real symmetric จึงเป็น Hermitian และ $v^\dagger Av$ เป็น real เมื่อเทียบ conjugate:

$$\lambda(v^\dagger v)=\bar\lambda(v^\dagger v)$$

$v^\dagger v\ne0$ จึงได้ $\lambda=\bar\lambda$ หรือ eigenvalue เป็นจำนวนจริง สำหรับ real symmetric matrix เราเลือก eigenvector ใน real vector space ได้จาก $(A-\lambda I)v=0$

### 2.5 Orthogonality ของ eigenvectors

ให้ $Av_1=\lambda_1v_1$ และ $Av_2=\lambda_2v_2$ จาก symmetry:

$$v_1^TAv_2=\lambda_2v_1^Tv_2=\lambda_1v_1^Tv_2$$

ดังนั้น $(\lambda_1-\lambda_2)v_1^Tv_2=0$ ถ้า eigenvalues ต่างกัน $\lambda_1\ne\lambda_2$ จะได้ $v_1^Tv_2=0$ คือ eigenvectors สองตัวตั้งฉากกัน สำหรับ eigenvalue ที่ซ้ำสามารถเลือก orthogonal basis ภายใน eigenspace ได้

### 2.6 Quadratic form ผ่าน eigen-decomposition

Hessian สมมาตรจึงแยกได้เป็น $H=Q\Lambda Q^T$ โดย eigenvectors ใน $Q$ เป็น principal directions และ eigenvalues $\lambda_i$ บอกขนาดกับเครื่องหมายของ curvature ตามทิศนั้น เมื่อแทนใน quadratic form:

$$
\begin{align*}
x^THx &= x^TQ\Lambda Q^Tx \\
&=(Q^Tx)^T\Lambda(Q^Tx) \\
&=\sum_i\lambda_i(v_i^Tx)^2
\end{align*}
$$

ดังนั้น $\lambda_i$ คือขนาดหลัก, $v_i$ คือทิศทางหลัก และ $(v_i^Tx)^2$ คือขนาดที่ $x$ มีส่วนร่วมในทิศ $v_i$

## License

โค้ด และเอกสารต้นฉบับของ Jakkarin Promsee ใช้ [MIT License](LICENSE); third-party materials ใช้เงื่อนไขของเจ้าของเดิม

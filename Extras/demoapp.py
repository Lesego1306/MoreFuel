
from functools import wraps
from flask import Flask, request, jsonify
app = Flask(__name__)

# In-memory mock database
orders = []
drivers = [
    {'id': 1, 'name': 'Thabo', 'available': True},
    {'id': 2, 'name': 'Lerato', 'available': False}
]

@app.route('/orders', methods=['POST'])
def place_order():
    data = request.get_json()
    order = {
        'id': len(orders) + 1,
        'customer': data['customer'],
        'address': data['address'],
        'fuel_type': data['fuel_type'],
        'quantity': data['quantity'],
        'status': 'Pending'
    }
    orders.append(order)
    return jsonify(order), 201

@app.route('/orders', methods=['GET'])
def get_orders():
    return jsonify(orders)

@app.route('/orders/<int:order_id>', methods=['PATCH'])
def update_order_status(order_id):
    for order in orders:
        if order['id'] == order_id:
            order['status'] = request.json.get('status', order['status'])
            return jsonify(order)
    return jsonify({'error': 'Order not found'}), 404

@app.route('/drivers', methods=['GET'])
def get_drivers():
    return jsonify(drivers)

if __name__ == '__main__':
    app.run(debug=True)
import sys
sys.path.append(r"C:\Users\messi\miniforge3\Scripts")
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///fuel_delivery.db'
db = SQLAlchemy(app)
class Driver(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    available = db.Column(db.Boolean, default=True)

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    customer = db.Column(db.String(100), nullable=False)
    address = db.Column(db.String(200), nullable=False)
    fuel_type = db.Column(db.String(50), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(20), default='Pending')
with app.app_context():
    db.create_all()
from flask_login import UserMixin

class User(db.Model, UserMixin):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(100))
    role = db.Column(db.String(20))  # 'admin', 'driver', 'customer'
from flask_login import LoginManager

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'  # Redirects to this view for unauthorized users
@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))
from flask_login import login_required, current_user

@app.route('/dashboard')
@login_required
def dashboard():
    return jsonify({'message': f'Welcome {current_user.username}!'})
from flask_login import logout_user

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Logged out successfully'})
from werkzeug.security import generate_password_hash, check_password_hash
@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    hashed_pw = generate_password_hash(data['password'], method='sha256')
    
    new_user = User(
        username=data['username'],
        password=hashed_pw,
        role=data.get('role', 'customer')  # Default role: customer
    )
    
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'}), 201
    role = db.Column(db.String(20))  # 'admin', 'driver', 'customer'
    from functools import wraps
from flask import abort
from flask_login import current_user

def role_required(required_role):
    def wrapper(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            if not current_user.is_authenticated or current_user.role != required_role:
                abort(403)
            return f(*args, **kwargs)
        return decorated
    return wrapper
@app.route('/admin/dashboard')
@login_required
@role_required('admin')
def admin_dashboard():
    return jsonify({'message': 'Welcome Admin!'})
from flask_login import logout_user, login_required

@app.route('/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Logged out successfully'})
from flask_login import current_user

data = request.get_json()
order = Order(
    customer=current_user.username,
    address=data['address'],
    fuel_type=data['fuel_type'],
    quantity=data['quantity']
)
driver_id = db.Column(db.Integer, db.ForeignKey('driver.id'))
order.driver_id = data.get('driver_id', order.driver_id)